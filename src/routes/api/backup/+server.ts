import type { EmailMessage, ServerConfig } from '#lib/services/server.ts';
import type { RequestHandler } from '@sveltejs/kit';
import POP3Client from 'poplib';
import { simpleParser } from 'mailparser';
import { z } from 'zod';

const TIMEOUT_MS = 30_000;

const ConfigSchema = z.object({
	email: z.string().min(1),
	appPassword: z.string().min(1),
	host: z.string().min(1),
	port: z.number().int().min(1).max(65535).default(995),
	limit: z.number().int().min(1).max(100).default(20)
});

export const POST: RequestHandler = async ({ request }) => {
	const result = ConfigSchema.safeParse(await request.json().catch(() => null));
	if (!result.success) {
		return Response.json({ error: 'Invalid or incomplete data' }, { status: 400 });
	}

	try {
		const emails = await fetchEmailsViaPOP3(result.data);
		return Response.json({ success: true, count: emails.length, emails });
	} catch (error: unknown) {
		console.error('POP3 error:', error instanceof Error ? error.message : error);
		return Response.json({ error: 'Failed to fetch emails' }, { status: 502 });
	}
};

function fetchEmailsViaPOP3(config: ServerConfig): Promise<EmailMessage[]> {
	return new Promise((resolve, reject) => {
		const emails: EmailMessage[] = [];
		let settled = false;
		let currentMsg = 0;
		let remaining = 0;

		const client = new POP3Client(config.port, config.host, {
			enabletls: true,
			ignoretlserrs: false
		});

		const finish = (error?: Error) => {
			if (settled) return;
			settled = true;
			clearTimeout(timer);
			try {
				client.quit();
			} catch {
				/* connection already closed */
			}
			if (error) reject(error);
			else resolve(emails);
		};

		const timer = setTimeout(() => finish(new Error('POP3 timeout')), TIMEOUT_MS);

		const fetchNext = () => {
			if (remaining <= 0 || currentMsg <= 0) return finish();
			client.retr(currentMsg);
		};

		client.on('error', (error: Error) => finish(error));
		client.on('invalid-state', (cmd: string) => finish(new Error(`Invalid state: ${cmd}`)));

		client.on('connect', () => client.login(config.email, config.appPassword));

		client.on('login', (ok: boolean) => {
			if (!ok) return finish(new Error('Auth failed'));
			client.stat();
		});

		client.on('stat', (ok: boolean, count: number) => {
			if (!ok) return finish(new Error('STAT failed'));
			currentMsg = count;
			remaining = Math.min(count, config.limit);
			fetchNext();
		});

		client.on('retr', async (ok: boolean, msgNumber: number, rawData: string) => {
			if (ok) {
				try {
					const parsed = await simpleParser(rawData);
					emails.push({
						id: msgNumber,
						from: parsed.from?.text ?? '',
						subject: parsed.subject ?? '',
						date: parsed.date?.toISOString() ?? '',
						text: parsed.text ?? '',
						html: typeof parsed.html === 'string' ? parsed.html : (parsed.textAsHtml ?? '')
					});
				} catch (error) {
					console.error(`Failed to parse message ${msgNumber}:`, error);
				}
			} else {
				console.error(`RETR failed for message ${msgNumber}`);
			}

			currentMsg--;
			remaining--;
			fetchNext();
		});
	});
}

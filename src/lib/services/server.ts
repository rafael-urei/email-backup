export interface ServerConfig {
	email: string;
	appPassword: string;
	host: string;
	port: number;
	protocol: 'POP3' | 'IMAP';
	deleteFromServer: boolean;
	limit: number;
}

export interface EmailMessage {
	id: string;
	from: string;
	subject: string;
	date: string;
	body: string;
	hasAttachments: boolean;
}

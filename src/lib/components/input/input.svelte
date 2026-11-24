<script lang="ts">
	import type { HTMLInputAttributes } from 'svelte/elements';
	import { tv, type VariantProps } from 'tailwind-variants';

	interface InputProps extends HTMLInputAttributes, VariantProps<typeof inputVariants> {
		variant?: 'default' | 'minimal';
		value?: any;
		checked?: boolean;
	}

	const inputVariants = tv({
		base: 'transition-all rounded-lg placeholder:opacity-50 text-sm border-neutral-100 border-2 px-3 py-1.5 focus:ring-neutral-600 focus:ring-2 hover:border-neutral-400 touch-appropriate',
		variants: {
			type: {
				checkbox:
					'rounded-md p-0 accent-neutral-500 bg-transparent checked:bg-neutral-500 outline-none ring-0 checked:hover:bg-neutral-500'
			}
		}
	});

	let {
		class: className,
		type = 'text',
		value = $bindable(),
		checked = $bindable(),
		...rest
	}: InputProps = $props();
</script>

{#if type === 'checkbox'}
	<input type="checkbox" bind:checked class={inputVariants({ type, className })} {...rest} />
{:else}
	<input {type} bind:value class={inputVariants({ type, className })} {...rest} />
{/if}

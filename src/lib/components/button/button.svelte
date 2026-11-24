<script lang="ts">
	import type { HTMLButtonAttributes } from 'svelte/elements';
	import { tv, type VariantProps } from 'tailwind-variants';

	interface ButtonProps extends HTMLButtonAttributes, VariantProps<typeof buttonVariants> {
		variant?: 'default' | 'minimal';
	}

	const buttonVariants = tv({
		base: 'cursor-pointer transition-all text-indigo-700 rounded-full text-sm border-indigo-300 border px-3 py-1 font-semibold hover:bg-indigo-500 hover:text-white focus:ring-indigo-600 focus:ring-2 hover:border-indigo-400 active:scale-98 disabled:opacity-20 disabled:pointer-events-none touch-appropriate'
	});

	let { children, class: className, ...rest }: ButtonProps = $props();
</script>

<button class={buttonVariants({ className })} {...rest}>
	{@render children?.()}
</button>

<script lang="ts">
	import { cn } from 'cn';
	import type { HTMLButtonAttributes } from 'svelte/elements';
	import { tv, type VariantProps } from 'tailwind-variants';

	interface ButtonProps extends HTMLButtonAttributes, VariantProps<typeof buttonVariants> {
		variant?: 'default' | 'minimal';
	}

	const buttonVariants = tv({
		base: 'transition-all bg-gray-100 rounded-full text-sm border-blue-300 border px-3 py-1 font-semibold focus:ring-blue-600 focus:ring-2 hover:bg-gray-200 hover:border-blue-400 active:scale-80 touch-appropriate'
	});

	let { children, class: className, ...rest }: ButtonProps = $props();
</script>

<button class={buttonVariants({ className })} {...rest}>
	{@render children?.()}
</button>

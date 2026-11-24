<script lang="ts">
	import type { HTMLSelectAttributes } from 'svelte/elements';
	import { tv, type VariantProps } from 'tailwind-variants';

	interface InputProps extends HTMLSelectAttributes, VariantProps<typeof selectVariants> {
		variant?: 'default' | 'minimal';
		items: { name: string; value: string | number }[];
	}

	const selectVariants = tv({
		base: 'transition-all rounded-lg placeholder:opacity-50 text-sm border-neutral-100 border-2 px-3 py-1.5 focus:ring-neutral-600 focus:ring-2 hover:border-neutral-400 touch-appropriate',
		variants: {
			type: {
				checkbox:
					'rounded-md p-0 accent-neutral-500 bg-transparent checked:bg-neutral-500 outline-none ring-0 checked:hover:bg-neutral-500'
			}
		}
	});

	let { items, class: className, value = $bindable(), ...rest }: InputProps = $props();
</script>

<select bind:value class={selectVariants({ type: rest.type, className })} {...rest}>
	{#each items as option (option.value)}
		<option>
			{option.name}
		</option>
	{/each}
</select>

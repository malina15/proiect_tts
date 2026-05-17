<script>
// LoadingSpinner.vue — wraps content with a Bootstrap spinner while an async operation is in progress.
// When loading=true: shows the spinner.
// When loading=false: renders the default slot content (the actual page content).
export default {
	props: ["loading"]  // boolean: true while the parent is fetching data
}
</script>

<template>
	<div v-if="loading">
		<div style="text-align: center">
			<div class="spinner-border" role="status">
				<span class="visually-hidden">Loading...</span>
			</div>
		</div>
	</div>
	<div v-if="!loading"><slot /></div>
</template>

<style></style>

<script>
// PageNotFoundView.vue — the catch-all 404 view registered at "/:catchAll(.*)" in the router.
// Shown automatically by Vue Router whenever the URL doesn't match any defined route.
export default {
}
</script>

<template>
	<div class="pntf-text d-flex justify-content-center " >
		<p>Oops! The requested page doesn't exist. The link might be broken or content might've been deleted.</p>
	</div>
</template>

<style>

.pntf-text{
	color: white;
}
</style>

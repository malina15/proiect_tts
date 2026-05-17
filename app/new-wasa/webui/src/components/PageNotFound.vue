<script>
// PageNotFound.vue — static 404 message shown when a route doesn't exist or a profile is inaccessible.
// Used both by PageNotFoundView (catch-all route) and ProfileView (banned or missing user).
export default {
}
</script>

<template>
	<div class="pntf-text h-100 d-flex justify-content-center align-items-center" >
		<p>Oops! The requested page doesn't exist. The link might be broken or content might've been deleted.</p>
	</div>
</template>

<style>

.pntf-text{
	color: white;
}
</style>

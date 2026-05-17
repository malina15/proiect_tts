<script>
// ErrorMsg.vue — a simple red Bootstrap alert shown at the bottom of the screen.
// Usage: <ErrorMsg v-if="errormsg" :msg="errormsg" />
// The 'msg' prop is any string (typically e.toString() from a caught exception).
export default {
	props: ['msg']  // the error message text to display
}
</script>

<template>
	<div class="d-flex justify-content-center alert alert-danger mt-3 error" role="alert">
		{{ msg }}
	</div>
</template>

<style>
.error {
    position: absolute;
    width: 50%;
    left: 25%;
    bottom: 0%;
}
</style>

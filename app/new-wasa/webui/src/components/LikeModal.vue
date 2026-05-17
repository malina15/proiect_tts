<script>
// LikeModal.vue — Bootstrap modal that lists the users who liked a photo.
// Props:
//   modal_id — unique id (e.g., "like_modal42") to avoid conflicts when multiple photos are rendered
//   likes    — array of CompleteUser objects (user_id + nickname) passed from Photo.vue
// Each user is rendered as a <UserMiniCard>; clicking a card navigates to that user's profile.
export default {
	props: ['modal_id', 'likes'],
}
</script>

<template>
    <div class="modal fade" :id="modal_id" tabindex="-1" aria-hidden="true">
    <div class="modal-dialog modal-dialog-centered modal-dialog-scrollable">
		<div class="modal-content">
		<div class="modal-header">
			<h1 class="modal-title fs-5" :id="modal_id">Likes</h1>
			<button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
		</div>
		<div class="modal-body">
			<UserMiniCard v-for="(user,index) in likes" 
			:key="index" 
			:identifier="user.user_id"
			:nickname="user.nickname"
			/>
		</div>
		</div>
	</div>
	</div>
</template>

<style>
</style>

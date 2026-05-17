<script>
// UserMiniCard.vue — compact user card shown in the search results list.
// Emits 'clickedUser' with the user's identifier when the card is clicked,
// allowing the parent (SearchView) to navigate to that user's profile.
export default {
	props: ['identifier', 'nickname'],  // identifier = opaque 16-char id; nickname = display name

    methods:{
        // Emit the user identifier to the parent so it can navigate to /users/:identifier
        clickedUser(){
            this.$emit('clickedUser', this.identifier)
        }
    },
}
</script>

<template>
    
    <div class="row mb-2 mt-2">
        <div class="col d-flex justify-content-center">
            <div class="user-mini-card card bg-transparent border-start">
                <div class="card-body">
                    <h5 @click="clickedUser" class="user-mini-card-title d-flex justify-content-center ">{{nickname }} @{{identifier }}</h5>
                </div>
            </div>
        </div>
    </div>
    
</template>

<style>
.user{
    color: var(--color-text);
}

.user-mini-card{
    color: var(--pf-text) !important;
    width: 25%;
    border: 1px solid rgba(255,255,255,0.12);
    background: rgba(255,255,255,0.04);
}

.user-mini-card-title:hover{
    cursor: pointer;
    font-weight: bold;
}
</style>

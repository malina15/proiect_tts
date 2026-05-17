<script>
// PhotoComment.vue — renders a single comment row inside CommentModal.
// Shows the comment text and a delete button (trash icon) when:
//   - the logged-in user IS the comment author (can delete own comment)
//   - the logged-in user IS the photo owner  (can delete any comment on own photo)
// On delete: calls DELETE /users/:id/photos/:photo_id/comments/:comment_id,
// then emits 'eliminateComment' so CommentModal (and Photo.vue) remove it from their local lists.
export default {
    data(){
        return {
            user: "",  // the current logged-in user's identifier, set in mounted()
        }
    },
	props: ['content', 'author', 'photo_owner', 'comment_id', 'photo_id', 'nickname'],

    methods:{
        async deleteComment(){
            try{
                // Delete comment: "/users/:id/photos/:photo_id/comments/:comment_id"
                await this.$axios.delete("/users/"+this.photo_owner+"/photos/"+this.photo_id+"/comments/"+this.comment_id)

                this.$emit('eliminateComment',this.comment_id)

            }catch (e){
                console.log(e.toString())
            }
        },
    },

    mounted(){
        this.user = localStorage.getItem('token')
    }

}
</script>

<template>
	<div class="container-fluid">

        <hr>
        <div class="row">
            <div class="col-10">
                <h5>{{nickname}} @{{author}}</h5>
            </div>

            <div class="col-2">
                <button v-if="user === author || user === photo_owner" class="btn my-btn-comm" @click="deleteComment">
                    <i class="fa-regular fa-trash-can my-trash-icon"></i>
                </button>
            </div>

        </div>

        <div class="row">
            <div class="col-12">
                {{content}}
            </div>

        </div>
        <hr>
    </div>
</template>

<style>
.my-btn-comm{
    border: none;
}
.my-btn-comm:hover{
    border: none;
    color: var(--color-red-danger);
    transform: scale(1.1);
}

</style>

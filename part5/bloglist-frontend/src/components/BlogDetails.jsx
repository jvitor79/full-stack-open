const BlogDetails = ({ blog, likeBlog, deleteBlog }) => {
  const addLike = () => {
    likeBlog(blog)
  }

  const removeBlog = () => {
    if (!window.confirm(`Are you sure you want to delete ${blog.title} by ${blog.author}?`)) {
      return
    }
    deleteBlog(blog.id)
  }

  return (
    <div>
      <p>{blog.url}</p>
      <p>Likes: {blog.likes}<button onClick={addLike}>Like</button></p>
      <p>Created by {blog.user.name}</p>
      <button onClick={removeBlog}>Delete</button>
    </div>
  )
}

export default BlogDetails
import BlogDetails from './BlogDetails'
import Togglable from './Togglable'

const Blog = ({ blog, likeBlog, deleteBlog }) => {

  const blogStyle = {
    paddingTop: 10,
    paddingLeft: 2,
    border: 'solid',
    borderWidth: 1,
    marginBottom: 5
  }

  return (
    <div style={blogStyle}>
      <div>
        <p>{blog.title} by {blog.author}</p>
      </div>
      <Togglable buttonLabel="Show blog" cancelLabel="Hide blog">
        <BlogDetails
          blog={blog}
          likeBlog={likeBlog}
          deleteBlog={deleteBlog}
        />
      </Togglable>
    </div>
  )
}


export default Blog
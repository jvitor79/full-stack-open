import Blog from './Blog'

const BlogTable = ({ blogs, likeBlog, deleteBlog }) => (
  <div>
    {blogs.map(blog =>
      <Blog key={blog.id} blog={blog} likeBlog={likeBlog} deleteBlog={deleteBlog} />
    )}
  </div>
)

export default BlogTable
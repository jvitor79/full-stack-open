import { useState } from 'react'

const BlogForm = ({ createBlog }) => {
  const [title, setTitle] = useState('')
  const [author, setAuthor] = useState('')
  const [url, setUrl] = useState('')

  const addBlog = (event) => {
    event.preventDefault()
    createBlog({ title, author, url })
    setTitle('')
    setAuthor('')
    setUrl('')
  }

  return (
    <div>
      <h2>Create new blog</h2>

      <form onSubmit={addBlog}>
        <table>
          <tbody>
            <tr>
              <td>
                <label>
                                    Title
                </label>
              </td>
              <td>
                <input
                  type="text"
                  name="title"
                  placeholder="Blog title"
                  value={title}
                  onChange={({ target }) => setTitle(target.value)}
                />
              </td>
            </tr>
            <tr>
              <td>
                <label>
                                    Author
                </label>
              </td>
              <td>
                <input
                  type="text"
                  name="author"
                  placeholder="Blog author"
                  value={author}
                  onChange={({ target }) => setAuthor(target.value)}
                />
              </td>
            </tr>
            <tr>
              <td>
                <label>
                                    URL
                </label>
              </td>
              <td>
                <input
                  type="text"
                  name="url"
                  placeholder="Blog URL"
                  value={url}
                  onChange={({ target }) => setUrl(target.value)}
                />
              </td>
            </tr>
            <tr>
              <td>
                <button type="submit">create</button>
              </td>
            </tr>
          </tbody>
        </table>
      </form>
    </div>
  )
}

export default BlogForm
import { useState, useEffect } from 'react'
import BlogTable from './components/BlogTable'
import ErrorMessage from './components/ErrorMessage'
import BlogForm from './components/BlogForm'
import LoginForm from './components/LoginForm'
import Togglable from './components/Togglable'
import { useRef } from 'react'
import blogService from './services/blogs'

const App = () => {
  const blogFormRef = useRef()
  const [blogs, setBlogs] = useState([])
  const [user, setUser] = useState(null)
  const [message, setErrorMessage] = useState('')
  const [isError, setIsError] = useState(false)

  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')

  useEffect(() => {
    const fetchBlogs = async () => {
      const blogs = await blogService.getAll()
      const sortedBlogs = blogs.sort((a, b) => b.likes - a.likes)
      setBlogs(sortedBlogs)
    }
    fetchBlogs()
  }, [])

  useEffect(() => {
    const loggedUserJSON = window.localStorage.getItem('loggedBlogAppUser')
    if (loggedUserJSON) {
      const user = JSON.parse(loggedUserJSON)
      setUser(user)
      blogService.setToken(user.token)
    }
  }, [])

  const createBlog = async (newBlog) => {
    try {
      const createdBlog = await blogService.create(newBlog)
      setBlogs(blogs.concat(createdBlog))
      setIsError(false)
      setErrorMessage('blog created successfully')
      setTimeout(() => {
        setErrorMessage('')
      }, 8000)
      blogFormRef.current.toggleVisibility()
    } catch (exception) {
      console.log(exception)
      setIsError(true)
      setErrorMessage('failed to create blog')
      setTimeout(() => {
        setErrorMessage('')
      }, 8000)
    }
  }

  const likeBlog = async (blog) => {
    try {
      const toUpdateBlog = {
        title: blog.title,
        author: blog.author,
        url: blog.url,
        user: blog.user.id,
        likes: blog.likes + 1
      }
      const updatedBlog = await blogService.update(blog.id, toUpdateBlog)
      const updatedBlogs = blogs.map(b => b.id === blog.id ? updatedBlog : b)
      setBlogs(updatedBlogs.sort((a, b) => b.likes - a.likes))
    } catch (exception) {
      console.log(exception)
    }
  }

  const deleteBlog = async (id) => {
    try {
      await blogService.remove(id)
      setBlogs(blogs.filter(b => b.id !== id))
    } catch (exception) {
      console.log(exception)
    }
  }

  if (!user) {
    return (
      <div>
        <ErrorMessage message={message} isError={isError} />
        <h2>Login</h2>
        <LoginForm
          username={username}
          setUsername={setUsername}
          password={password}
          setPassword={setPassword}
          setUser={setUser}
          setErrorMessage={setErrorMessage}
          setIsError={setIsError}
        />
      </div>
    )
  }

  return (

    <div>
      <button onClick={() => {
        window.localStorage.removeItem('loggedBlogAppUser')
        setUsername('')
        setPassword('')
        blogService.setToken('')
        setUser(null)
      }}>logout</button>
      <h2>blogs</h2>

      <ErrorMessage message={message} isError={isError} />

      <p>{user.name} logged in</p>

      <Togglable buttonLabel="Create new blog" cancelLabel="Cancel" ref={blogFormRef}>
        <BlogForm
          createBlog={createBlog}
        />
      </Togglable>

      <BlogTable blogs={blogs} likeBlog={likeBlog} deleteBlog={deleteBlog} />
    </div>
  )
}

export default App
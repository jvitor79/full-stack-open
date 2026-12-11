import loginService from '../services/login'

const LoginForm = ({ username, setUsername, password, setPassword, setUser, setErrorMessage, setIsError }) => {
  const handleLogin = async (event) => {
    event.preventDefault()
    const username = event.target.username.value
    const password = event.target.password.value
    try {
      const user = await loginService.login({ username, password })
      window.localStorage.setItem('loggedBlogAppUser', JSON.stringify(user))
      setIsError(false)
      setUser(user)
      setUsername('')
      setPassword('')
      setErrorMessage('login successful')
      setTimeout(() => {
        setErrorMessage('')
      }, 8000)
    } catch (exception) {
      console.log(exception)
      setUsername('')
      setPassword('')
      setIsError(true)
      setErrorMessage('wrong credentials')
      setTimeout(() => {
        setErrorMessage('')
        setIsError(false)
      }, 8000)
    }
  }
  return (
    <form onSubmit={handleLogin}>
      <label>
                username
        <input
          type="text"
          name="username"
          onChange={({ target }) => setUsername(target.value)}
          value={username}
        />
      </label>
      <label>
                password
        <input
          type="password"
          name="password"
          onChange={({ target }) => setPassword(target.value)}
          value={password}
        />
      </label>
      <button type="submit">login</button>
    </form>
  )
}

export default LoginForm
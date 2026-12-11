const Message = ({ message, isError }) => (
  message ? <div style={
    {
      color: isError ? 'red' : 'green',
      padding: '10px',
      border: '1px solid',
      borderColor: isError ? 'red' : 'green',
      backgroundColor: isError ? '#fdd' : '#dfd'
    }
  }>{message}</div> : null
)

export default Message
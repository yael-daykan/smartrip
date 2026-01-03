// components/GlobalMessage/GlobalMessage.tsx
import React, { useEffect } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { Toast, ToastContainer } from 'react-bootstrap'
import { RootState } from '../../redux/store'
import { clearMessage } from '../../redux/messageSlice'

const GlobalMessage = () => {
  const { text, type } = useSelector((state: RootState) => state.message)
  const dispatch = useDispatch()

  useEffect(() => {
    if (text) {
      const timer = setTimeout(() => dispatch(clearMessage()), 2000)
      return () => clearTimeout(timer)
    }
  }, [text, dispatch])

  if (!text) return null

  return (
    <ToastContainer position="top-center" className="mt-5">
      <Toast bg={type === 'error' ? 'danger' : 'success'} show={!!text}>
        <Toast.Body className="text-white">{text}</Toast.Body>
      </Toast>
    </ToastContainer>
  )
}

export default GlobalMessage

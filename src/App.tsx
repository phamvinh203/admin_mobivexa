
import { ToastContainer } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'
import HomePage from './pages/Home/HomePage'

function App() {


  return (
    <>
      <HomePage/>
      <ToastContainer position="top-right" autoClose={3000} newestOnTop />
    </>
  )
}

export default App

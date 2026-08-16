
import { ToastContainer } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'
import AppRoutes from './routes/appRoute'

function App() {


  return (
    <>
      <AppRoutes />
      <ToastContainer position="top-right" autoClose={3000} newestOnTop />
    </>
  )
}

export default App

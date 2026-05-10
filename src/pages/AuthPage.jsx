import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/auth-context'

const initialValues = {
  username: '',
  password: '',
}

function AuthPage() {
  const navigate = useNavigate()
  const { login, signup } = useAuth()
  const [mode, setMode] = useState('login')
  const [formValues, setFormValues] = useState(initialValues)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const onChange = (event) => {
    const { name, value } = event.target
    setFormValues((previous) => ({ ...previous, [name]: value }))
  }

  const onSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setLoading(true)

    try {
      if (mode === 'login') {
        await login(formValues)
      } else {
        await signup(formValues)
      }

      navigate('/')
    } catch (submitError) {
      setError(submitError.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="mx-auto mt-6 w-full max-w-[540px]">
      <div className="rounded-[22px] border border-[#d7c7b9] bg-[#f8f4ef] p-7">
        <h2 className="mb-1 font-['Playfair_Display'] text-3xl text-[#1f1e1d]">
          {mode === 'login' ? 'Welcome Back' : 'Create an Account'}
        </h2>
        <p className="m-0 text-[#534f4d]">Use username and password to continue.</p>

        <div className="mb-4 mt-4 grid grid-cols-2 overflow-hidden rounded-[10px] border border-[#d7c7b9]">
          <button
            type="button"
            className={`cursor-pointer border-0 px-3 py-[11px] font-bold transition ${
              mode === 'login' ? 'bg-[#ead8c8] text-[#1f1e1d]' : 'bg-transparent text-[#534f4d]'
            }`}
            onClick={() => setMode('login')}
          >
            Login
          </button>
          <button
            type="button"
            className={`cursor-pointer border-0 px-3 py-[11px] font-bold transition ${
              mode === 'signup' ? 'bg-[#ead8c8] text-[#1f1e1d]' : 'bg-transparent text-[#534f4d]'
            }`}
            onClick={() => setMode('signup')}
          >
            Signup
          </button>
        </div>

        <form onSubmit={onSubmit} className="flex flex-col gap-2">
          <label htmlFor="username" className="text-sm text-[#534f4d]">Username</label>
          <input
            id="username"
            name="username"
            type="text"
            required
            value={formValues.username}
            onChange={onChange}
            placeholder="Enter username"
            className="rounded-[10px] border border-[#d7c7b9] bg-white px-3 py-2.5 text-[0.95rem] text-[#1f1e1d] outline-none focus:border-[#1f1e1d]"
          />

          <label htmlFor="password" className="text-sm text-[#534f4d]">Password</label>
          <input
            id="password"
            name="password"
            type="password"
            required
            minLength={4}
            value={formValues.password}
            onChange={onChange}
            placeholder="Enter password"
            className="rounded-[10px] border border-[#d7c7b9] bg-white px-3 py-2.5 text-[0.95rem] text-[#1f1e1d] outline-none focus:border-[#1f1e1d]"
          />

          {error ? <p className="mt-1 text-sm text-[#b42318]">{error}</p> : null}

          <button
            type="submit"
            className="mt-2 rounded-[10px] border-0 bg-[#1f1e1d] px-3 py-[11px] font-bold text-[#f8f4ef]"
            disabled={loading}
          >
            {loading
              ? 'Please wait...'
              : mode === 'login'
                ? 'Login'
                : 'Create account'}
          </button>
        </form>
      </div>
    </section>
  )
}

export default AuthPage

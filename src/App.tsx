import { BrowserRouter } from 'react-router-dom'
import './App.css'
import ErrorBoundary from './components/common/ErrorBoundary'
import { QueryErrorResetBoundary } from '@tanstack/react-query'
import { Suspense } from 'react'
import Loading from './components/common/Spinner'
import AppRoutes from './routes';

function App() {

  return (
    <>
      <BrowserRouter>
        <ErrorBoundary>
          <QueryErrorResetBoundary>
            <Suspense fallback={<Loading />}>
                <AppRoutes />
            </Suspense>
          </QueryErrorResetBoundary>
        </ErrorBoundary>
      </BrowserRouter>
    </>
  )
}

export default App

import { Outlet } from 'react-router-dom'
export default function Layout () {
  return (
    <div style={{padding:40}}>
      <nav>Top Nav Bar (add links here)</nav>
      <Outlet />
    </div>
  )
}

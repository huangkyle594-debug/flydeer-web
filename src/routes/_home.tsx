import {createFileRoute, Outlet} from '@tanstack/react-router'
import {Header} from '@/components/home/Header.tsx'
import {Footer} from '@/components/home/Footer.tsx'
import {LoginDialog} from '@/features/auth/LoginDialog.tsx'

export const Route = createFileRoute('/_home')({
    component: HomeContainer,
})

function HomeContainer() {
    return (
        <div className="flex min-h-screen flex-col">
            <Header/>
            <main className="flex-1">
                <Outlet/>
            </main>
            <Footer/>
            <LoginDialog/>
        </div>
    )
}

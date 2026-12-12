import './globals.css';import {Nav} from '@/components/ui';
export const metadata={title:'Human Capital Exchange',description:'Internal talent marketplace'};
export default function L({children}:{children:React.ReactNode}){return <html lang="en"><body><Nav/><main className="mx-auto max-w-6xl px-4 py-6">{children}</main></body></html>}


import { Link } from 'react-router'
import { buttonStyles } from '../components/ui/buttonStyles'
import { cn } from '../lib/cn'

export default function NotFoundPage() {
  return (
    <section>
      <h1 className="text-2xl font-semibold">페이지를 찾을 수 없어요</h1>
      <p className="mt-2 text-gray-700">주소가 바뀌었거나 없는 페이지예요.</p>
      <Link to="/" className={cn(buttonStyles(), 'mt-6')}>
        홈으로 돌아가기
      </Link>
    </section>
  )
}

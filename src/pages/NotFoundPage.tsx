import { Link } from 'react-router'

export default function NotFoundPage() {
  return (
    <section>
      <h1 className="text-2xl font-semibold">페이지를 찾을 수 없어요</h1>
      <Link
        to="/"
        className="mt-4 inline-block text-brand-navy underline hover:text-brand-navy-strong"
      >
        홈으로 돌아가기
      </Link>
    </section>
  )
}

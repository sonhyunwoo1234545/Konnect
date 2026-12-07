import { useParams } from 'react-router'

export default function ProgramDetailPage() {
  const { id } = useParams()

  return (
    <section>
      <h1 className="text-2xl font-semibold md:text-3xl">공고 상세</h1>
      <p className="mt-2 text-gray-700">
        공고 번호 {id}의 내용을 준비하고 있어요.
      </p>
    </section>
  )
}

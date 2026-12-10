import type { Program } from '../domain/program'

/**
 * Sample notices for development and the demo. They are not real notices.
 * Dates are offsets from today so the list never goes stale:
 * `startOffset: -10` means "opened 10 days ago", `deadlineOffset: null` means "closes when filled".
 *
 * Every entry in `requirements` must be met (they are combined with AND). Descriptions must say the
 * same thing: no "A or B" alternatives and no "preferred" groups, which the requirements cannot express.
 */
export type SampleProgram = Omit<Program, 'applyStart' | 'deadline'> & {
  startOffset: number
  deadlineOffset: number | null
}

export const SAMPLE_PROGRAMS: SampleProgram[] = [
  {
    id: 'scholarship-merit',
    title: '성적우수 장학생 선발',
    organizer: '학생지원팀',
    category: 'scholarship',
    summary: '직전 학기 성적이 우수한 재학생에게 등록금 일부를 지원합니다.',
    description:
      '직전 학기 평균 학점 3.5 이상인 2~4학년 재학생을 대상으로 등록금의 50%를 지원합니다. 신청서는 온라인으로 제출합니다.',
    startOffset: -7,
    deadlineOffset: 5,
    requirements: [
      { type: 'grade', allowed: [2, 3, 4] },
      { type: 'status', allowed: ['enrolled'] },
      { type: 'gpa', min: 3.5 },
    ],
    otherRequirements: [],
  },
  {
    id: 'scholarship-need',
    title: '생활비 지원 장학금',
    organizer: '학생지원팀',
    category: 'scholarship',
    summary: '소득분위 기준을 충족하는 학생에게 학기 생활비를 지원합니다.',
    description:
      '소득분위 4분위 이하 재학생에게 학기당 생활비 150만 원을 지원합니다. 평균 학점 2.5 이상이어야 합니다.',
    startOffset: -3,
    deadlineOffset: 12,
    requirements: [
      { type: 'status', allowed: ['enrolled'] },
      { type: 'income', max: 4 },
      { type: 'gpa', min: 2.5 },
    ],
    otherRequirements: [],
  },
  {
    id: 'scholarship-freshman',
    title: '신입생 정착 장학금',
    organizer: '학생지원팀',
    category: 'scholarship',
    summary: '1학년 학생의 첫 학기 적응을 돕는 장학금입니다.',
    description:
      '1학년 재학생 중 학교생활 계획서를 제출한 학생을 심사해 50명에게 100만 원을 지원합니다.',
    startOffset: -1,
    deadlineOffset: 0,
    requirements: [
      { type: 'grade', allowed: [1] },
      { type: 'status', allowed: ['enrolled'] },
    ],
    otherRequirements: ['학교생활 계획서 심사'],
  },
  {
    id: 'scholarship-international',
    title: '외국인 유학생 우수 장학금',
    organizer: '국제교류팀',
    category: 'scholarship',
    summary: '성적이 우수한 외국인 유학생에게 등록금을 지원합니다.',
    description:
      '평균 학점 3.0 이상인 외국인 유학생 재학생에게 등록금의 30%를 지원합니다. 한국어능력시험 성적표를 함께 제출합니다.',
    startOffset: -10,
    deadlineOffset: 20,
    requirements: [
      { type: 'nationality', allowed: ['international'] },
      { type: 'status', allowed: ['enrolled'] },
      { type: 'gpa', min: 3.0 },
    ],
    otherRequirements: ['한국어능력시험 성적표 제출'],
  },
  {
    id: 'scholarship-engineering',
    title: '공학계열 연구 장학금',
    organizer: '창의공과대학 행정실',
    category: 'scholarship',
    summary: '학부 연구에 참여하는 공학계열 학생을 지원합니다.',
    description:
      '창의공과대학·소프트웨어융합대학 3~4학년 학생 중 학부 연구실에 참여하는 학생에게 월 30만 원을 지원합니다.',
    startOffset: -20,
    deadlineOffset: -2,
    requirements: [
      { type: 'college', allowed: ['engineering', 'software'] },
      { type: 'grade', allowed: [3, 4] },
    ],
    otherRequirements: ['학부 연구실 참여', '지도교수 추천서'],
  },
  {
    id: 'job-it-intern',
    title: 'IT 기업 겨울방학 인턴십',
    organizer: '경력개발센터',
    category: 'job',
    summary: '협약 IT 기업에서 6주간 인턴으로 일합니다.',
    description:
      '서비스 기획, 개발, 데이터 직무 인턴을 모집합니다. 3~4학년 중 재학생과 졸업예정자가 지원할 수 있으며 서류와 면접으로 선발합니다.',
    startOffset: -5,
    deadlineOffset: 3,
    requirements: [
      { type: 'grade', allowed: [3, 4] },
      { type: 'status', allowed: ['enrolled', 'graduating'] },
    ],
    otherRequirements: ['서류 심사', '면접'],
  },
  {
    id: 'job-public-intern',
    title: '공공기관 체험형 인턴',
    organizer: '경력개발센터',
    category: 'job',
    summary: '공공기관에서 4주간 행정 업무를 경험합니다.',
    description:
      '전 학년 재학생·휴학생이 지원할 수 있습니다. 근무지는 선발 후 배정합니다.',
    startOffset: -2,
    deadlineOffset: 9,
    requirements: [{ type: 'status', allowed: ['enrolled', 'leave'] }],
    otherRequirements: [],
  },
  {
    id: 'job-mentoring',
    title: '현직자 직무 멘토링',
    organizer: '경력개발센터',
    category: 'job',
    summary: '희망 직무의 현직자와 4주간 1:1 멘토링을 합니다.',
    description:
      '마케팅, 금융, 개발, 디자인 등 8개 직무의 현직자가 멘토로 참여합니다. 선착순으로 마감합니다.',
    startOffset: -1,
    deadlineOffset: null,
    requirements: [],
    otherRequirements: [],
  },
  {
    id: 'job-design-portfolio',
    title: '디자인 포트폴리오 첨삭',
    organizer: '조형대학 행정실',
    category: 'job',
    summary: '취업 준비 중인 디자인 전공생의 포트폴리오를 첨삭합니다.',
    description:
      '조형대학·예술대학 4학년(졸업예정자 포함)을 대상으로 현직 디자이너가 포트폴리오를 첨삭합니다.',
    startOffset: -4,
    deadlineOffset: 14,
    requirements: [
      { type: 'college', allowed: ['design', 'arts'] },
      { type: 'grade', allowed: [4] },
    ],
    otherRequirements: [],
  },
  {
    id: 'job-finance-academy',
    title: '금융권 취업 아카데미',
    organizer: '경상대학 행정실',
    category: 'job',
    summary: '금융권 취업을 위한 8주 교육 과정입니다.',
    description:
      '경상대학·경영대학 학생 중 평균 학점 3.0 이상인 학생이 지원할 수 있습니다. 수료자에게는 수료증을 발급합니다.',
    startOffset: -6,
    deadlineOffset: 7,
    requirements: [
      { type: 'college', allowed: ['economics', 'business'] },
      { type: 'gpa', min: 3.0 },
    ],
    otherRequirements: [],
  },
  {
    id: 'global-exchange',
    title: '해외 교환학생 파견',
    organizer: '국제교류팀',
    category: 'global',
    summary: '협정 대학에서 한 학기 동안 수학합니다.',
    description:
      '2~3학년 내국인 재학생 중 평균 학점 3.0 이상인 학생을 선발합니다. 어학 성적과 면접으로 최종 선발합니다.',
    startOffset: -14,
    deadlineOffset: 18,
    requirements: [
      { type: 'grade', allowed: [2, 3] },
      { type: 'status', allowed: ['enrolled'] },
      { type: 'gpa', min: 3.0 },
      { type: 'nationality', allowed: ['domestic'] },
    ],
    otherRequirements: ['어학 성적 제출', '면접'],
  },
  {
    id: 'global-short-term',
    title: '겨울방학 단기 해외연수',
    organizer: '국제교류팀',
    category: 'global',
    summary: '3주 동안 해외 대학의 어학·문화 프로그램에 참여합니다.',
    description:
      '전 학년 재학생이 지원할 수 있으며, 소득분위 6분위 이하 학생에게 참가비 일부를 지원합니다.',
    startOffset: -8,
    deadlineOffset: 2,
    requirements: [{ type: 'status', allowed: ['enrolled'] }],
    otherRequirements: [],
  },
  {
    id: 'global-buddy',
    title: '외국인 유학생 버디 프로그램',
    organizer: '국제교류팀',
    category: 'global',
    summary: '유학생과 짝을 이뤄 한 학기 동안 교류합니다.',
    description:
      '내국인 학생과 유학생이 짝을 이뤄 학교생활을 함께합니다. 활동 시간은 봉사 시간으로 인정됩니다.',
    startOffset: 0,
    deadlineOffset: 25,
    requirements: [],
    otherRequirements: [],
  },
  {
    id: 'campus-volunteer',
    title: '지역 아동 교육봉사단',
    organizer: '사회봉사센터',
    category: 'campus',
    summary: '지역 아동센터에서 학습 멘토로 활동합니다.',
    description:
      '한 학기 동안 주 1회 아동센터에서 학습을 돕습니다. 재학생과 휴학생 모두 지원할 수 있습니다.',
    startOffset: -3,
    deadlineOffset: 10,
    requirements: [{ type: 'status', allowed: ['enrolled', 'leave'] }],
    otherRequirements: [],
  },
  {
    id: 'campus-ambassador',
    title: '학교 홍보대사 모집',
    organizer: '홍보팀',
    category: 'campus',
    summary: '학교 행사와 캠퍼스 투어를 진행할 홍보대사를 뽑습니다.',
    description:
      '1~3학년 재학생을 대상으로 서류와 면접을 거쳐 선발합니다. 활동비가 지급됩니다.',
    startOffset: -9,
    deadlineOffset: 1,
    requirements: [
      { type: 'grade', allowed: [1, 2, 3] },
      { type: 'status', allowed: ['enrolled'] },
    ],
    otherRequirements: ['서류 심사', '면접'],
  },
  {
    id: 'campus-startup',
    title: '학생 창업 아이디어 경진대회',
    organizer: '창업지원단',
    category: 'campus',
    summary: '창업 아이디어를 발표하고 지원금을 받을 수 있습니다.',
    description:
      '개인 또는 3인 이하 팀으로 참가합니다. 우수 팀에게 시제품 제작 지원금을 드립니다.',
    startOffset: -12,
    deadlineOffset: 6,
    requirements: [],
    otherRequirements: ['개인 또는 3인 이하 팀으로 참가', '사업계획서 심사'],
  },
  {
    id: 'campus-sports-league',
    title: '교내 풋살 리그 참가팀 모집',
    organizer: '체육대학 학생회',
    category: 'campus',
    summary: '학과·동아리 단위 풋살 리그 참가팀을 모집합니다.',
    description: '팀당 7~10명으로 구성해 신청합니다. 선착순으로 마감합니다.',
    startOffset: -2,
    deadlineOffset: null,
    requirements: [],
    otherRequirements: ['팀당 7~10명으로 신청'],
  },
  {
    id: 'campus-closed-festival',
    title: '축제 기획단 모집',
    organizer: '총학생회',
    category: 'campus',
    summary: '내년 봄 축제를 함께 기획할 학생을 모집합니다.',
    description: '전 학년 재학생이 지원할 수 있습니다.',
    startOffset: -30,
    deadlineOffset: -5,
    requirements: [{ type: 'status', allowed: ['enrolled'] }],
    otherRequirements: [],
  },
  {
    id: 'academic-double-major',
    title: '다전공 신청',
    organizer: '학사팀',
    category: 'academic',
    summary: '복수전공·부전공을 신청합니다.',
    description:
      '2~3학년 재학생이 신청할 수 있으며, 평균 학점 2.5 이상이어야 합니다.',
    startOffset: -4,
    deadlineOffset: 4,
    requirements: [
      { type: 'grade', allowed: [2, 3] },
      { type: 'status', allowed: ['enrolled'] },
      { type: 'gpa', min: 2.5 },
    ],
    otherRequirements: [],
  },
  {
    id: 'academic-early-graduation',
    title: '조기졸업 신청',
    organizer: '학사팀',
    category: 'academic',
    summary: '졸업 요건을 일찍 채운 학생이 조기졸업을 신청합니다.',
    description:
      '평균 학점 4.0 이상인 졸업예정자가 신청할 수 있습니다. 학과 심사를 거칩니다.',
    startOffset: -2,
    deadlineOffset: 11,
    requirements: [
      { type: 'status', allowed: ['graduating'] },
      { type: 'gpa', min: 4.0 },
    ],
    otherRequirements: ['학과 심사'],
  },
  {
    id: 'academic-return',
    title: '복학 신청',
    organizer: '학사팀',
    category: 'academic',
    summary: '다음 학기에 복학할 휴학생이 신청합니다.',
    description: '휴학 중인 학생은 기간 안에 온라인으로 복학을 신청합니다.',
    startOffset: -6,
    deadlineOffset: 16,
    requirements: [{ type: 'status', allowed: ['leave'] }],
    otherRequirements: [],
  },
  {
    id: 'korean-language-class',
    title: '유학생 한국어 특강',
    organizer: '한국어교육센터',
    category: 'korean',
    summary: '학업에 필요한 한국어 글쓰기와 발표를 배웁니다.',
    description:
      '외국인 유학생을 대상으로 주 2회, 8주 동안 진행합니다. 수강료는 없습니다.',
    startOffset: -5,
    deadlineOffset: 8,
    requirements: [{ type: 'nationality', allowed: ['international'] }],
    otherRequirements: [],
  },
  {
    id: 'korean-culture-trip',
    title: '한국 문화 체험 답사',
    organizer: '한국어교육센터',
    category: 'korean',
    summary: '유학생과 내국인 학생이 함께 문화 유적지를 답사합니다.',
    description:
      '유학생 20명과 내국인 학생 10명을 모집합니다. 참가비는 무료입니다.',
    startOffset: -1,
    deadlineOffset: 13,
    requirements: [],
    otherRequirements: [],
  },
  {
    id: 'korean-tutor',
    title: '한국어 튜터 모집',
    organizer: '한국어교육센터',
    category: 'korean',
    summary: '유학생의 한국어 학습을 돕는 튜터를 모집합니다.',
    description:
      '글로벌인문·지역대학 내국인 학생 중 평균 학점 3.0 이상인 학생이 지원할 수 있습니다.',
    startOffset: -3,
    deadlineOffset: 9,
    requirements: [
      { type: 'college', allowed: ['humanities'] },
      { type: 'nationality', allowed: ['domestic'] },
      { type: 'gpa', min: 3.0 },
    ],
    otherRequirements: [],
  },
]

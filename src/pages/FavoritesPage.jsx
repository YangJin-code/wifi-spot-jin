// import React from 'react'
// import { useFavoritesContext } from '../contexts/FavoritesContext'
// import { Link } from 'react-router-dom'
// const FavoritesPage = () => {

//   const { favorites, remove } = useFavoritesContext()
//   return (
//     <div className='mx-auto max-w-3xl'>
//       <h1 className='text-xl font-bold'>Favorites</h1>
//       <p className='mt-1 text-sm text-slate-500'>즐겨찾기</p>
//       <ul >

//         {favorites.map((f, i) => (
//           <li key={i} >
//             <div>
//               {f.name}
//             </div>
//             <p>

//               {f.detail}
//             </p>
//             <Link to="/map" state={{ selectedSpot: f }}>{f.name} 지도에서 보기</Link>
//             <button onClick={() => remove(f)}>즐겨찾기 제거 </button>

//           </li>
//         ))}
//       </ul>
//     </div>
//   )
// }

// export default FavoritesPage
import React, { useMemo, useState } from 'react'
import { useFavoritesContext } from '../contexts/FavoritesContext'
import { Link } from 'react-router-dom'
import { getDirectionUrl } from '../components/MapView'

const FavoritesPage = () => {
  const { favorites, remove } = useFavoritesContext()

  const [search, setSearch] = useState('')
  const [sort, setSort] = useState('recent')
  const [category, setCategory] = useState('전체')

  // 저장된 카테고리 목록
  const categories = useMemo(() => {
    return ['전체', ...new Set(favorites.map(f => f.category).filter(Boolean))]
  }, [favorites])

  // 검색 및 필터링
  const filteredFavorites = useMemo(() => {
    let result = [...favorites]

    if (search.trim()) {
      const keyword = search.toLowerCase()

      result = result.filter(f =>
        `${f.name} ${f.detail || ''} ${f.category || ''} ${f.provider || ''}`
          .toLowerCase()
          .includes(keyword)
      )
    }

    if (category !== '전체') {
      result = result.filter(f => f.category === category)
    }

    if (sort === 'name') {
      result.sort((a, b) => a.name.localeCompare(b.name, 'ko'))
    } else if (sort === 'recent') {
      result.reverse()
    }

    return result
  }, [favorites, search, category, sort])

  return (
    <div className="mx-auto max-w-6xl space-y-6 pb-6">

      {/* 페이지 헤더 */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-600 to-blue-800 px-6 py-8 text-white shadow-lg sm:px-9 sm:py-10">

        <div className="relative z-10">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15 text-2xl">
            ♥
          </div>

          <p className="text-sm font-medium text-blue-100">
            내 상비약 편의점
          </p>

          <h1 className="mt-2 text-3xl font-bold tracking-tight">
            My Favorites
          </h1>

          <p className="mt-2 text-sm text-blue-100">
            자주 이용하는 상비약을 파는 편의점을 한곳에서 관리해 보세요.
          </p>

          <div className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white/15 px-4 py-2">
            <span className="text-sm text-blue-100">
              저장된 장소
            </span>
            <span className="text-lg font-bold">
              {favorites.length}
            </span>
            <span className="text-sm text-blue-100">개</span>
          </div>
        </div>

        {/* 배경 장식 */}
        <div className="pointer-events-none absolute -right-10 -top-16 h-64 w-64 rounded-full border-[35px] border-white/10" />
        <div className="pointer-events-none absolute -bottom-24 right-24 h-52 w-52 rounded-full bg-white/5" />

      </section>

      {/* 검색 및 필터 */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">

        <div className="flex flex-col gap-3 md:flex-row">

          {/* 검색창 */}
          <div className="relative flex-1">
            <svg
              className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <circle cx="11" cy="11" r="7" strokeWidth="2" />
              <path d="m16 16 4 4" strokeWidth="2" strokeLinecap="round" />
            </svg>

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="와이파이 이름이나 주소를 검색하세요"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
            />
          </div>

          {/* 카테고리 */}
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none focus:border-blue-500"
          >
            {categories.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>

          {/* 정렬 */}
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none focus:border-blue-500"
          >
            <option value="recent">최근 추가순</option>
            <option value="name">이름순</option>
          </select>

        </div>

        <div className="mt-4 flex items-center justify-between text-xs text-slate-500">
          <span>검색 결과</span>
          <span>
            <b className="text-blue-600">{filteredFavorites.length}</b>
            {' '} / {favorites.length}개
          </span>
        </div>

      </section>

      {/* 즐겨찾기 목록 */}
      {filteredFavorites.length > 0 ? (

        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">

          {filteredFavorites.map((f) => (

            <article
              key={`${f.name}-${f.lat}-${f.lng}`}
              className="group flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg"
            >

              {/* 카드 상단 */}
              <div className="flex items-start justify-between gap-3">

                <div className="flex min-w-0 items-center gap-3">

                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                    <svg
                      className="h-6 w-6"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        d="M2 8.5a15 15 0 0 1 20 0M5.5 12.5a10 10 0 0 1 13 0M9 16.3a5 5 0 0 1 6 0"
                        strokeWidth="2"
                        strokeLinecap="round"
                      />
                      <circle cx="12" cy="20" r="1" fill="currentColor" />
                    </svg>
                  </div>

                  <div className="min-w-0">
                    <h2 className="truncate text-sm font-bold text-slate-800">
                      {f.name}
                    </h2>

                    <p className="mt-1 text-xs text-slate-400">
                      {f.provider || '상비약 파는 편의점'}
                    </p>
                  </div>

                </div>

                {/* 즐겨찾기 해제 */}
                <button
                  type="button"
                  onClick={() => remove(f)}
                  aria-label={`${f.name} 즐겨찾기 해제`}
                  title="즐겨찾기 해제"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-rose-50 text-rose-500 transition hover:bg-rose-100 hover:text-rose-600"
                >
                  <svg
                    className="h-5 w-5"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path d="M12 21.35 10.55 20C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09A5.98 5.98 0 0 1 16.5 3C19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.51L12 21.35Z" />
                  </svg>
                </button>

              </div>

              {/* 카드 정보 */}
              <div className="mt-5 flex-1">

                <div className="flex items-start gap-2 text-sm text-slate-500">
                  <svg
                    className="mt-0.5 h-4 w-4 shrink-0 text-slate-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      d="M12 21s8-7.2 8-13a8 8 0 1 0-16 0c0 5.8 8 13 8 13Z"
                      strokeWidth="1.8"
                    />
                    <circle cx="12" cy="8" r="2.5" strokeWidth="1.8" />
                  </svg>

                  <p className="line-clamp-2 leading-relaxed">
                    {f.detail || '주소 정보가 없습니다.'}
                  </p>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">

                  {f.category && (
                    <span className="rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-600">
                      {f.category}
                    </span>
                  )}

                  {f.phone && (
                    <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs text-slate-500">
                      {f.phone}
                    </span>
                  )}

                </div>

              </div>

              {/* 카드 하단 버튼 */}
              <div className="mt-5 grid grid-cols-2 gap-2 border-t border-slate-100 pt-4">

                <Link
                  to="/map"
                  state={{ selectedSpot: f }}
                  className="flex items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-3 py-2.5 text-xs font-semibold text-white transition hover:bg-blue-700"
                >
                  <svg
                    className="h-4 w-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      d="M3 6 9 3l6 3 6-3v15l-6 3-6-3-6 3V6Z"
                      strokeWidth="1.8"
                      strokeLinejoin="round"
                    />
                    <path d="M9 3v15m6-12v15" strokeWidth="1.8" />
                  </svg>
                  지도에서 보기
                </Link>

                <a
                  href={getDirectionUrl(f)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-600 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600"
                >
                  <svg
                    className="h-4 w-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      d="M12 22s8-4 8-11a8 8 0 1 0-16 0c0 7 8 11 8 11Z"
                      strokeWidth="1.8"
                    />
                    <circle cx="12" cy="11" r="2.5" strokeWidth="1.8" />
                  </svg>
                  길찾기
                </a>

              </div>

            </article>

          ))}

        </section>

      ) : (

        /* 빈 화면 */
        <section className="rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">

          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-blue-50 text-4xl">
            {favorites.length === 0 ? '♡' : '🔍'}
          </div>

          <h2 className="mt-6 text-lg font-bold text-slate-800">
            {favorites.length === 0
              ? '아직 저장된 편의점이 없어요'
              : '검색 결과가 없습니다'}
          </h2>

          <p className="mt-2 text-sm leading-relaxed text-slate-500">
            {favorites.length === 0
              ? '마음에 드는 상비약을 파는 편의점을 찾아 즐겨찾기에 추가해 보세요.'
              : '다른 검색어나 카테고리로 다시 찾아보세요.'}
          </p>

          {favorites.length === 0 ? (
            <Link
              to="/map"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
            >
              상비약 파는 편의점 찾으러 가기
              <span>→</span>
            </Link>
          ) : (
            <button
              onClick={() => {
                setSearch('')
                setCategory('전체')
              }}
              className="mt-6 rounded-xl bg-slate-100 px-5 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-200"
            >
              검색 초기화
            </button>
          )}

        </section>

      )}

    </div>
  )
}

export default FavoritesPage
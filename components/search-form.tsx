'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select } from '@/components/ui/select'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Tag } from '@/lib/types'
import { useI18n } from '@/lib/i18n/context'

interface SearchFormProps {
  tags: Tag[]
  initialParams: {
    q?: string
    tag?: string
    difficulty?: string
    time?: string
  }
}

export function SearchForm({ tags, initialParams }: SearchFormProps) {
  const router = useRouter()
  const { t } = useI18n()
  const [query, setQuery] = useState(initialParams.q || '')
  const [selectedTag, setSelectedTag] = useState(initialParams.tag || '')
  const [difficulty, setDifficulty] = useState(initialParams.difficulty || '')
  const [time, setTime] = useState(initialParams.time || '')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const params = new URLSearchParams()
    
    if (query) params.set('q', query)
    if (selectedTag) params.set('tag', selectedTag)
    if (difficulty) params.set('difficulty', difficulty)
    if (time) params.set('time', time)

    router.push(`/search?${params.toString()}`)
  }

  const clearFilters = () => {
    setQuery('')
    setSelectedTag('')
    setDifficulty('')
    setTime('')
    router.push('/search')
  }

  return (
    <Card>
      <CardContent className="pt-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="search">{t('search.search')}</Label>
            <Input
              id="search"
              type="text"
              placeholder={t('search.placeholder')}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label htmlFor="tag">{t('search.tag')}</Label>
              <Select
                id="tag"
                value={selectedTag}
                onChange={(e) => setSelectedTag(e.target.value)}
              >
                <option value="">{t('search.all')}</option>
                {tags.map((tag) => (
                  <option key={tag.id} value={tag.id}>
                    {tag.name}
                  </option>
                ))}
              </Select>
            </div>

            <div>
              <Label htmlFor="difficulty">{t('recipe.difficulty')}</Label>
              <Select
                id="difficulty"
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
              >
                <option value="">{t('search.all')}</option>
                <option value="easy">{t('recipe.easy')}</option>
                <option value="medium">{t('recipe.medium')}</option>
                <option value="hard">{t('recipe.hard')}</option>
              </Select>
            </div>

            <div>
              <Label htmlFor="time">{t('search.time')}</Label>
              <Select
                id="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
              >
                <option value="">{t('search.timeOptions.all')}</option>
                <option value="0-15">{t('search.timeOptions.0-15')}</option>
                <option value="15-30">{t('search.timeOptions.15-30')}</option>
                <option value="30-60">{t('search.timeOptions.30-60')}</option>
                <option value="60-120">{t('search.timeOptions.60-120')}</option>
                <option value=">120">{t('search.timeOptions.>120')}</option>
              </Select>
            </div>
          </div>

          <div className="flex gap-2">
            <Button type="submit" className="flex-1">
              {t('search.search')}
            </Button>
            <Button type="button" variant="outline" onClick={clearFilters}>
              {t('search.clearFilters')}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}


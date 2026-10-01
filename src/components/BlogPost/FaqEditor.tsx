import { Box, Button, IconButton, Paper, Stack, TextField, Typography } from '@mui/material'
import { AddRounded, ArrowDownwardRounded, ArrowUpwardRounded, DeleteOutlineRounded } from '@mui/icons-material'
import type { BlogFaqInput } from '../../services/BlogPostServices/BlogPostTypes'
import { BRAND } from '../../config/brand'

const MAX_FAQS = 15

interface FaqEditorProps {
  value: BlogFaqInput[]
  onChange: (next: BlogFaqInput[]) => void
}

/** Thêm/sửa/xoá/sắp xếp FAQ (FR-blog-020), tối đa 15 mục (BR-blog-022, E-blog-011). */
export default function FaqEditor({ value, onChange }: FaqEditorProps) {
  const update = (index: number, patch: Partial<BlogFaqInput>) => {
    onChange(value.map((item, i) => (i === index ? { ...item, ...patch } : item)))
  }

  const remove = (index: number) => onChange(value.filter((_, i) => i !== index))

  const move = (index: number, dir: -1 | 1) => {
    const target = index + dir
    if (target < 0 || target >= value.length) return
    const next = [...value]
    ;[next[index], next[target]] = [next[target], next[index]]
    onChange(next)
  }

  const add = () => {
    if (value.length >= MAX_FAQS) return
    onChange([...value, { question: '', answer: '' }])
  }

  return (
    <Stack spacing={1.5}>
      {value.length === 0 && (
        <Typography variant="body2" sx={{ color: BRAND.slate }}>
          Chưa có câu hỏi nào.
        </Typography>
      )}

      {value.map((faq, index) => (
        <Paper
          key={index}
          variant="outlined"
          sx={{ p: 2, borderRadius: 2, borderColor: 'rgba(16, 19, 22, 0.12)' }}
        >
          <Stack direction="row" spacing={1} sx={{ alignItems: 'flex-start' }}>
            <Stack sx={{ pt: 0.5 }}>
              <IconButton size="small" disabled={index === 0} onClick={() => move(index, -1)}>
                <ArrowUpwardRounded fontSize="small" />
              </IconButton>
              <IconButton size="small" disabled={index === value.length - 1} onClick={() => move(index, 1)}>
                <ArrowDownwardRounded fontSize="small" />
              </IconButton>
            </Stack>

            <Stack spacing={1.5} sx={{ flex: 1, minWidth: 0 }}>
              <TextField
                label={`Câu hỏi ${index + 1}`}
                size="small"
                fullWidth
                value={faq.question}
                onChange={(e) => update(index, { question: e.target.value })}
                slotProps={{ htmlInput: { maxLength: 300 } }}
                helperText={`${faq.question.length}/300`}
              />
              <TextField
                label="Câu trả lời"
                size="small"
                fullWidth
                multiline
                minRows={2}
                value={faq.answer}
                onChange={(e) => update(index, { answer: e.target.value })}
                slotProps={{ htmlInput: { maxLength: 3000 } }}
                helperText={`${faq.answer.length}/3000`}
              />
            </Stack>

            <IconButton size="small" onClick={() => remove(index)} sx={{ color: BRAND.danger }}>
              <DeleteOutlineRounded fontSize="small" />
            </IconButton>
          </Stack>
        </Paper>
      ))}

      <Box>
        <Button
          size="small"
          startIcon={<AddRounded />}
          onClick={add}
          disabled={value.length >= MAX_FAQS}
          sx={{ textTransform: 'none', color: BRAND.teal }}
        >
          Thêm câu hỏi ({value.length}/{MAX_FAQS})
        </Button>
      </Box>
    </Stack>
  )
}

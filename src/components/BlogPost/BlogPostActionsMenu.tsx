import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Divider, IconButton, ListItemIcon, ListItemText, Menu, MenuItem } from '@mui/material'
import { DeleteOutlineRounded, EditOutlined, MoreVertOutlined, VisibilityOutlined } from '@mui/icons-material'
import { deleteBlogPost } from '../../services/BlogPostServices/BlogPostServices'
import type { AdminPostListItem } from '../../services/BlogPostServices/BlogPostTypes'
import { useMenuAnchor } from '../../hooks/useMenuAnchor'
import { useEntityMutation } from '../../hooks/useEntityMutation'
import { BRAND } from '../../config/brand'
import ConfirmDeleteDialog from '../common/ConfirmDeleteDialog'
import { openBlogPreview } from './blogPreview'

/** Điều khiển trạng thái đầy đủ (xuất bản/hẹn lịch/lưu trữ...) sống ở trang sửa
 *  bài (`PublishPanel`) — menu dòng danh sách chỉ giữ 3 thao tác nhanh để không
 *  lặp lại cùng logic chuyển trạng thái ở hai nơi. */
export default function BlogPostActionsMenu({ post }: { post: AdminPostListItem }) {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { anchorEl, isOpen, openMenu, closeMenu, runAfterClose, menuSlotProps } = useMenuAnchor()
  const [confirmDelete, setConfirmDelete] = useState(false)

  // RVW-019: helper dùng chung với `PublishPanel` — cắt `window.opener`, báo rõ
  // khi popup bị chặn. Danh sách không có form đang mở nên không truyền `ensureSaved`.
  const previewMutation = useMutation({
    mutationFn: () => openBlogPreview(post.id),
  })

  const deleteMutation = useEntityMutation(
    () => deleteBlogPost(post.id),
    'Xoá bài viết thất bại.',
    // RVW-027: xoá bài cũng đổi `_count.posts` hiển thị ở 2 trang danh mục/tag.
    () => {
      queryClient.invalidateQueries({ queryKey: ['blogPosts'] })
      queryClient.invalidateQueries({ queryKey: ['blogCategories'] })
      queryClient.invalidateQueries({ queryKey: ['blogTags'] })
    },
    () => setConfirmDelete(false),
  )

  return (
    <>
      <IconButton size="small" onClick={(e) => openMenu(e.currentTarget)}>
        <MoreVertOutlined fontSize="small" />
      </IconButton>

      <Menu anchorEl={anchorEl} open={isOpen} onClose={closeMenu} slotProps={menuSlotProps}>
        <MenuItem onClick={() => runAfterClose(() => navigate(`/blog/posts/${post.id}/edit`))}>
          <ListItemIcon>
            <EditOutlined fontSize="small" />
          </ListItemIcon>
          <ListItemText>Sửa</ListItemText>
        </MenuItem>

        <MenuItem onClick={() => runAfterClose(() => previewMutation.mutate())}>
          <ListItemIcon>
            <VisibilityOutlined fontSize="small" />
          </ListItemIcon>
          <ListItemText>Xem trước</ListItemText>
        </MenuItem>

        <Divider />

        <MenuItem onClick={() => runAfterClose(() => setConfirmDelete(true))} sx={{ color: BRAND.danger }}>
          <ListItemIcon>
            <DeleteOutlineRounded fontSize="small" sx={{ color: BRAND.danger }} />
          </ListItemIcon>
          <ListItemText>Xoá bài viết</ListItemText>
        </MenuItem>
      </Menu>

      <ConfirmDeleteDialog
        open={confirmDelete}
        title="Xoá bài viết?"
        description={
          <>
            Bạn có chắc muốn xoá <strong>{post.title}</strong>?
          </>
        }
        pending={deleteMutation.isPending}
        onConfirm={() => deleteMutation.mutate()}
        onCancel={() => setConfirmDelete(false)}
      />
    </>
  )
}

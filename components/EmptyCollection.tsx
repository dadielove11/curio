type Props = { onAddClick: () => void }

export function EmptyCollection({ onAddClick }: Props) {
  return (
    <div className="empty-collection">
      <p>还没有收藏，点击下方按钮开始</p>
      <button
        className="btn-primary"
        style={{ width: 'auto', padding: '10px 28px' }}
        onClick={onAddClick}
      >
        新增第一件收藏
      </button>
    </div>
  )
}

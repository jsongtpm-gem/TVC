'use client'

import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import { useEffect } from 'react'

interface Props {
  value: string
  onChange: (html: string) => void
  placeholder?: string
}

export default function RichTextEditor({ value, onChange, placeholder }: Props) {
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit,
    ],
    content: value,
    editorProps: {
      attributes: {
        class: 'tiptap-editor',
        'data-placeholder': placeholder ?? 'Begin writing…',
      },
    },
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML())
    },
  })

  // Sync external value changes (e.g. loading data)
  useEffect(() => {
    if (editor && value !== editor.getHTML()) {
      editor.commands.setContent(value)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value])

  if (!editor) return null

  const btn = (label: string, action: () => void, active?: boolean) => (
    <button
      type="button"
      onMouseDown={e => { e.preventDefault(); action() }}
      className={`px-2 py-1 text-xs rounded transition-colors
        ${active ? 'bg-burgundy-700 text-white' : 'bg-ivory-200 hover:bg-ivory-300 text-burgundy-800'}`}
    >
      {label}
    </button>
  )

  return (
    <div className="border border-ivory-300 rounded-sm overflow-hidden">
      {/* Toolbar */}
      <div className="flex flex-wrap gap-1 px-2 py-1.5 bg-ivory-100 border-b border-ivory-300">
        {btn('B',  () => editor.chain().focus().toggleBold().run(),        editor.isActive('bold'))}
        {btn('I',  () => editor.chain().focus().toggleItalic().run(),      editor.isActive('italic'))}
        {btn('H2', () => editor.chain().focus().toggleHeading({ level: 2 }).run(), editor.isActive('heading', { level: 2 }))}
        {btn('H3', () => editor.chain().focus().toggleHeading({ level: 3 }).run(), editor.isActive('heading', { level: 3 }))}
        {btn('• List', () => editor.chain().focus().toggleBulletList().run(),  editor.isActive('bulletList'))}
        {btn('1. List', () => editor.chain().focus().toggleOrderedList().run(), editor.isActive('orderedList'))}
        {btn('¶',  () => editor.chain().focus().setParagraph().run())}
      </div>

      <EditorContent editor={editor} />
    </div>
  )
}

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronRight, File, Folder, FolderOpen } from "lucide-react";
import type { TreeNode } from "@/types";
import { cn } from "@/utils/cn";

const FILE_ICONS: Record<string, string> = {
  ts: "text-blue-500",
  tsx: "text-blue-500",
  js: "text-amber-500",
  jsx: "text-amber-500",
  json: "text-yellow-600",
  md: "text-slate-500",
  py: "text-green-600",
  go: "text-cyan-500",
  rs: "text-orange-600",
  java: "text-red-500",
  rb: "text-red-400",
  css: "text-pink-500",
  scss: "text-pink-500",
  html: "text-orange-500",
  yml: "text-purple-500",
  yaml: "text-purple-500",
  toml: "text-gray-600",
  lock: "text-gray-400",
};

function fileColor(name: string): string {
  const ext = name.includes(".") ? name.slice(name.lastIndexOf(".") + 1).toLowerCase() : "";
  return FILE_ICONS[ext] ?? "text-ink-500";
}

function TreeRow({ node, depth }: { node: TreeNode; depth: number }) {
  const [open, setOpen] = useState(depth < 1);

  if (node.type === "dir") {
    return (
      <div>
        <button
          onClick={() => setOpen((o) => !o)}
          className={cn(
            "flex w-full items-center gap-1.5 rounded-md py-1 pr-2 text-left text-sm transition-colors hover:bg-brand-50/60",
            open && "text-ink-900 font-medium"
          )}
          style={{ paddingLeft: `${depth * 14 + 8}px` }}
        >
          <motion.span animate={{ rotate: open ? 90 : 0 }} transition={{ duration: 0.15 }}>
            <ChevronRight className="h-3.5 w-3.5 text-ink-500" />
          </motion.span>
          {open ? (
            <FolderOpen className="h-4 w-4 text-brand-600" strokeWidth={2} />
          ) : (
            <Folder className="h-4 w-4 text-brand-500" strokeWidth={2} />
          )}
          <span className="truncate text-ink-800">{node.name}</span>
          {node.children && (
            <span className="ml-auto text-[10px] font-medium text-ink-500">
              {node.children.length}
            </span>
          )}
        </button>
        <AnimatePresence initial={false}>
          {open && node.children && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.18, ease: "easeOut" }}
              className="overflow-hidden"
            >
              {node.children.map((child) => (
                <TreeRow key={child.path} node={child} depth={depth + 1} />
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  return (
    <div
      className="flex items-center gap-1.5 rounded-md py-1 pr-2 text-sm text-ink-700"
      style={{ paddingLeft: `${depth * 14 + 22}px` }}
    >
      <File className={cn("h-3.5 w-3.5", fileColor(node.name))} strokeWidth={2} />
      <span className="truncate">{node.name}</span>
    </div>
  );
}

export function RepoTree({ tree }: { tree: TreeNode[] }) {
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-gray-100 px-4 py-2.5">
        <span className="text-xs font-semibold uppercase tracking-wider text-ink-500">File tree</span>
        <span className="text-[10px] font-medium text-ink-500">{tree.length} root items</span>
      </div>
      <div className="flex-1 overflow-y-auto px-2 py-2">
        {tree.length === 0 ? (
          <div className="px-2 py-8 text-center text-sm text-ink-500">No files found.</div>
        ) : (
          tree.map((node) => <TreeRow key={node.path} node={node} depth={0} />)
        )}
      </div>
    </div>
  );
}

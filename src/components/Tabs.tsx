import React, { useEffect, useRef, useState } from "react";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { coldarkCold } from "react-syntax-highlighter/dist/esm/styles/prism";
import { FaCopy, FaCheck } from "react-icons/fa";
import styles from "./Tabs.module.css";

interface Tab {
  id: string;
  label: string;
  language: string;
  content: string;
}

interface TabsProps {
  tabs: Tab[];
}

const CopyButton = ({ tab }: { tab: Tab }) => {
  const latestAttempt = useRef(0);
  const [copiedAttempt, setCopiedAttempt] = useState<number | null>(null);
  const copied = copiedAttempt !== null;

  useEffect(() => {
    if (copiedAttempt === null) return;
    const timer = setTimeout(() => setCopiedAttempt(null), 5000);
    return () => clearTimeout(timer);
  }, [copiedAttempt]);

  const handleCopyClick = async () => {
    const attempt = ++latestAttempt.current;
    setCopiedAttempt(null);
    try {
      await navigator.clipboard.writeText(tab.content.trim());
      if (attempt === latestAttempt.current) setCopiedAttempt(attempt);
    } catch (err) {
      console.error("Failed to copy:", err);
    }
  };

  return (
    <button
      type="button"
      className={styles["copy-button"]}
      onClick={handleCopyClick}
      aria-label={`${copied ? "Copied" : "Copy"} ${tab.label}`}
    >
      {copied ? (
        <FaCheck className={styles.icon} />
      ) : (
        <FaCopy className={styles.icon} />
      )}
    </button>
  );
};

const Tabs: React.FC<TabsProps> = ({ tabs }) => {
  const [activeTab, setActiveTab] = useState(tabs[0].id);
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div className={styles.tabs}>
      <div className={styles["tab-header"]}>
        <div className={styles["tab-buttons"]}>
          {tabs.map((tab) => (
            <button
              key={tab.id}
              className={activeTab === tab.id ? styles.active : ""}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <button
          className={styles["expand-button"]}
          onClick={() => setIsExpanded((prev) => !prev)}
          aria-expanded={isExpanded}
          aria-controls="tabs-content"
          type="button"
        >
          {isExpanded ? "Compact" : "Expand"}
        </button>
      </div>
      <div id="tabs-content" className={styles["tab-content"]}>
        {tabs.map((tab) => (
          <div
            key={tab.id}
            className={`${styles["tab-pane"]} ${
              activeTab === tab.id ? styles.active : ""
            }`}
          >
            <div className={styles["code-container"]}>
              {activeTab === tab.id && (
                <CopyButton key={tab.content} tab={tab} />
              )}
              <SyntaxHighlighter
                language={tab.language}
                style={coldarkCold}
                customStyle={{
                  maxHeight: isExpanded ? "none" : "360px",
                  overflow: "auto",
                  background: "var(--euclid-surface)",
                  border: "1px solid var(--euclid-line)",
                  borderRadius: "14px",
                  boxShadow: "0 12px 30px rgba(17, 24, 28, 0.04)",
                }}
              >
                {tab.content.trim()}
              </SyntaxHighlighter>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Tabs;

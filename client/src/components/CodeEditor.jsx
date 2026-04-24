import React from 'react';
import CodeMirror from '@uiw/react-codemirror';
import { cpp } from '@codemirror/lang-cpp';
import { java } from '@codemirror/lang-java';
import { python } from '@codemirror/lang-python';
import { javascript } from '@codemirror/lang-javascript';
import { EditorView } from '@codemirror/view';

// Custom dark theme extensions for CodeMirror
const customTheme = EditorView.theme({
  "&": {
    backgroundColor: "transparent !important",
    height: "100%"
  },
  ".cm-gutters": {
    backgroundColor: "rgba(255, 255, 255, 0.02)",
    color: "#6e7681",
    borderRight: "1px solid #30363d"
  },
  ".cm-activeLineGutter": {
    backgroundColor: "rgba(255, 255, 255, 0.05)"
  }
});

const getLanguageExtension = (language) => {
  switch (language) {
    case 'cpp': return cpp();
    case 'java': return java();
    case 'python': return python();
    case 'javascript': return javascript({ jsx: true });
    default: return javascript();
  }
};

const CodeEditor = ({ code, setCode, language }) => {
  const onChange = React.useCallback((val, viewUpdate) => {
    setCode(val);
  }, [setCode]);

  return (
    <CodeMirror
      value={code}
      height="100%"
      theme="dark"
      extensions={[getLanguageExtension(language), customTheme]}
      onChange={onChange}
      basicSetup={{
        lineNumbers: true,
        highlightActiveLineGutter: true,
        foldGutter: true,
        dropCursor: true,
        allowMultipleSelections: true,
        indentOnInput: true,
        bracketMatching: true,
        closeBrackets: true,
        autocompletion: true,
        rectangularSelection: true,
        crosshairCursor: true,
        highlightActiveLine: true,
        highlightSelectionMatches: true,
        closeBracketsKeymap: true,
        defaultKeymap: true,
        searchKeymap: true,
        historyKeymap: true,
        foldKeymap: true,
        completionKeymap: true,
        lintKeymap: true,
      }}
    />
  );
};

export default CodeEditor;

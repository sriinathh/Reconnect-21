import React from "react";

interface State {
  hasError: boolean;
  message: string;
}

export default class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  State
> {
  state: State = { hasError: false, message: "" };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error?.message || "Unexpected rendering error." };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            minHeight: "100vh",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            padding: "24px",
            textAlign: "center",
            background: "#fafcf8",
            color: "#101b2c",
            fontFamily: "system-ui, sans-serif"
          }}
        >
          <h1 style={{ fontSize: "1.6rem", fontWeight: 800, marginBottom: "8px" }}>
            ReConnect-21 hit a quick snag
          </h1>
          <p style={{ maxWidth: 460, color: "#475569", marginBottom: "18px" }}>
            {this.state.message}
          </p>
          <button
            onClick={() => window.location.reload()}
            style={{
              background: "#087a45",
              color: "#fff",
              border: 0,
              borderRadius: "999px",
              padding: "10px 22px",
              fontWeight: 700,
              cursor: "pointer"
            }}
          >
            Reload Page
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

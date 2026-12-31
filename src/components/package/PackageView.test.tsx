// Copyright (C) 2026 Toit contributors.
// Use of this source code is governed by an MIT-style license that can be
// found in the LICENSE file.

import { createTheme, MuiThemeProvider } from "@material-ui/core/styles";
import React from "react";
import ReactDOM from "react-dom";
import { act } from "react-dom/test-utils";
import { MemoryRouter } from "react-router-dom";
import PackageView from "./PackageView";

// Returns the text of the page after the response of the server was handled.
async function renderPackage(path: string, status: number, body: string): Promise<string | null> {
  window.fetch = jest.fn().mockResolvedValue({
    ok: status === 200,
    status: status,
    statusText: "",
    text: () => Promise.resolve(body),
  });
  const container = document.createElement("div");
  await act(async () => {
    ReactDOM.render(
      <MuiThemeProvider theme={createTheme()}>
        <MemoryRouter initialEntries={["/package/" + path]}>
          <PackageView />
        </MemoryRouter>
      </MuiThemeProvider>,
      container
    );
  });
  const text = container.textContent;
  ReactDOM.unmountComponentAtNode(container);
  return text;
}

function versionLine(version: string) {
  return JSON.stringify({
    result: {
      version: {
        name: "morse",
        description: "Morse code",
        license: "MIT",
        url: "github.com/toitware/toit-morse",
        version: version,
        dependencies: [],
      },
    },
  });
}

test("shows a package", async () => {
  const text = await renderPackage(
    "github.com%2Ftoitware%2Ftoit-morse@v1.0.0",
    200,
    versionLine("1.0.0") + "\n" + versionLine("1.1.0") + "\n"
  );
  expect(text).toContain("jag pkg install github.com/toitware/toit-morse@1.0.0");
});

test("tells that a package doesn't exist", async () => {
  const text = await renderPackage(
    "github.com%2Ftoitware%2Fnope@v1.0.0",
    404,
    '{"error":{"code":5,"message":"package \'github.com/toitware/nope\' did not exist","details":[]}}'
  );
  expect(text).toContain("There is no package 'github.com/toitware/nope'.");
});

test("tells that the server has a problem", async () => {
  const text = await renderPackage("github.com%2Ftoitware%2Ftoit-morse@v1.0.0", 502, "<html>Bad gateway</html>");
  expect(text).toContain("Failed to load the package");
});

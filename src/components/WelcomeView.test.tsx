// Copyright (C) 2026 Toit contributors.
// Use of this source code is governed by an MIT-style license that can be
// found in the LICENSE file.

import { createTheme, MuiThemeProvider } from "@material-ui/core/styles";
import React from "react";
import ReactDOM from "react-dom";
import { MemoryRouter } from "react-router-dom";
import { Package } from "./ExploreView";
import WelcomeView from "./WelcomeView";

function renderOnPhone(packages: Package[]): string | null {
  const theme = createTheme({ props: { MuiWithWidth: { initialWidth: "xs" } } });
  const container = document.createElement("div");
  ReactDOM.render(
    <MuiThemeProvider theme={theme}>
      <MemoryRouter>
        <WelcomeView packages={packages} />
      </MemoryRouter>
    </MuiThemeProvider>,
    container
  );
  const text = container.textContent;
  ReactDOM.unmountComponentAtNode(container);
  return text;
}

function featured(name: string, url: string): Package {
  return { result: { package: { name, url, description: "", license: "MIT", latestVersion: "1.0.0" } } };
}

test("shows the start page without packages on a phone", () => {
  // This is what the page gets if the server can't be reached.
  const text = renderOnPhone([]);
  expect(text).toContain("Start learning");
});

test("shows the start page if some featured packages are missing", () => {
  const text = renderOnPhone([featured("mqtt", "github.com/toitware/mqtt")]);
  expect(text).toContain("mqtt");
});

import * as React from "react";
import AppBar from "@mui/material/AppBar";
import Toolbar from "@mui/material/Toolbar";
import InputBase from "@mui/material/InputBase";
import SearchIcon from "@mui/icons-material/Search";
import "./search-bar.css";

export function SearchBar() {
  return (
    <AppBar>
      <Toolbar>
        <div className="search">
          <div className="search-icon-wrapper">
            <SearchIcon />
          </div>
          <InputBase
            className="search-input"
            placeholder="Search…"
            inputProps={{ "aria-label": "search" }}
          />
        </div>
      </Toolbar>
    </AppBar>
  );
}

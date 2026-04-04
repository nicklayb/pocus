{
  inputs = {
    nixpkgs.url = "github:nixos/nixpkgs/nixos-25.11";
    flake-utils.url = "github:numtide/flake-utils";
  };

  outputs =
    {
      self,
      nixpkgs,
      flake-utils,
    }:
    flake-utils.lib.eachDefaultSystem (
      system:
      let
        pkgs = import nixpkgs { inherit system; };
        linuxPackages = if pkgs.stdenv.isLinux then [ pkgs.ungoogled-chromium ] else [ ];
        linuxText =
          if pkgs.stdenv.isLinux then
            ''
              echo "│                                   │";
              echo "│ Make sure to use chromium         │";
            ''
          else
            "";
      in
      {
        devShells.default = pkgs.mkShell {
          nativeBuildInputs = with pkgs; [
            pkg-config
            wrapGAppsHook4
            cargo
            cargo-tauri
            rust-analyzer
            rustc
            nodejs_24
            nodePackages.npm
          ];
          buildInputs =
            with pkgs;
            [
              librsvg
              webkitgtk_4_1
              direnv
              just
              just-lsp
            ]
            ++ linuxPackages;

          shellHook = ''
            export XDG_DATA_DIRS="$GSETTINGS_SCHEMAS_PATH"
            eval "$(direnv hook bash)"
            direnv allow

            echo "┌───────────────────────────────────┐";
            echo "│                                   │";
            echo "│                         P O C U S │";
            echo "│                                   │";
            echo "├ To start Tauri dev env:           │";
            echo "│    $ just start                   │";
            echo "│                                   │";
            echo "├ To start Vite dev env:            │";
            echo "│    $ just dev                     │";
            ${linuxText}
            echo "│                                   │";
            echo "└───────────────────────────────────┘";
          '';
        };
      }
    );
}

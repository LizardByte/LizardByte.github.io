#!/usr/bin/env bash
set -e

output_dir="${READTHEDOCS_OUTPUT}html"

# For non PR builds, create a dummy index.html and exit early
# ReadTheDocs sets READTHEDOCS_VERSION_TYPE to "external" for PR/external builds
rtd_version_type="${READTHEDOCS_VERSION_TYPE:-}"
echo "ReadTheDocs version type: ${rtd_version_type}"
if [[ "${rtd_version_type}" != "external" ]]; then
  echo "Not a pull request build, creating dummy index.html"
  mkdir -p "${output_dir}"
  cat > "${output_dir}/index.html" <<'EOF'
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Preview not available</title>
</head>
<body>
<h1>Preview not available</h1>
<p>Previews are only generated for pull requests.</p>
</body>
</html>
EOF
  echo "Dummy index.html written to ${output_dir}"
  exit 0
fi

source_dir="$PWD"
jackal_dir=$(mktemp -d)
trap 'rm -rf -- "$jackal_dir"' EXIT
git clone --quiet --depth 1 --branch master https://github.com/LizardByte/jackal.git "$jackal_dir"
preview_config="$jackal_dir/_config_readthedocs.yml"
printf 'baseurl: "/%s"\n' "${READTHEDOCS_VERSION}" > "$preview_config"

cd "$jackal_dir"
export BUNDLE_FROZEN=true
bundle install
bundle exec jekyll build --source "$source_dir" \
  --config "$source_dir/_config_jackal.yml,$source_dir/_config_jackal_preview.yml,$preview_config" \
  --destination "$output_dir"

# frozen_string_literal: true

# Run with bundle exec ruby scripts/test_preview_posts.rb
require "fileutils"
require "jekyll"
require "tmpdir"

# Read the Docs checks out the theme inside the main site, including its example posts.
Dir.mktmpdir do |source|
  posts = %w[_posts/2020-01-01-news.md _posts/releases/2020-01-02-release.md]
  sample = "third-party/beautiful-jekyll/_posts/2020-01-03-example.md"
  (posts + [sample]).each do |path|
    file = File.join(source, path)
    FileUtils.mkdir_p(File.dirname(file))
    File.write(file, "---\ntitle: Test\n---\n")
  end

  config = Jekyll.configuration(
    "config" => File.expand_path("../_config_theme.yml", __dir__),
    "source" => source
  )
  site = Jekyll::Site.new(config)
  site.reader.read_directories
  actual = site.posts.docs.map(&:relative_path).sort
  abort "Expected only site posts, got #{actual.inspect}" unless actual == posts
end

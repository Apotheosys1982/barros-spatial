# Read exactly one JSON-compatible YAML document. Custom tags and aliases are rejected.
require "json"
require "psych"

source = STDIN.read
stream = Psych.parse_stream(source)
abort "Expected one YAML document" unless stream.children.length == 1

def check(node)
  abort "YAML aliases, anchors and explicit tags are unsupported" if
    node.is_a?(Psych::Nodes::Alias) || (node.respond_to?(:anchor) && node.anchor) ||
    (node.respond_to?(:tag) && node.tag)

  if node.is_a?(Psych::Nodes::Mapping)
    keys = node.children.each_slice(2).map do |key, _|
      abort "YAML keys must be scalar strings" unless key.is_a?(Psych::Nodes::Scalar)
      key.value
    end
    abort "Duplicate YAML keys" unless keys.uniq == keys
  end
  (node.children || []).each { |child| check(child) }
end

begin
  check(stream)
  puts JSON.generate(Psych.safe_load(source, aliases: false))
rescue Psych::Exception, JSON::GeneratorError => error
  abort error.message
end

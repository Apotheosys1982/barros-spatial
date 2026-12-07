#!/usr/bin/env python3
"""Inspect a triangulated Wavefront OBJ without modifying it or loading referenced files."""
import argparse
from collections import Counter, defaultdict
import hashlib
import json
import math
from pathlib import Path


def load(path):
    vertices, triangles = [], []
    with path.open(encoding="utf-8") as source:
        for line, text in enumerate(source, 1):
            fields = text.partition("#")[0].split()
            if not fields:
                continue
            directive, *values = fields
            if directive == "v":
                if len(values) != 3:
                    raise ValueError(f"Line {line}: expected three XYZ coordinates")
                point = tuple(map(float, values))
                if not all(math.isfinite(coord) for coord in point):
                    raise ValueError(f"Line {line}: non-finite coordinate")
                vertices.append(point)
            if directive == "f":
                if len(values) != 3:
                    raise ValueError(f"Line {line}: expected a triangulated face")
                indices = []
                for token in values:
                    index = int(token.split("/", 1)[0])
                    indices.append((index - 1) if index > 0 else len(vertices) + index if index < 0 else -1)
                if min(indices) < 0 or max(indices) >= len(vertices):
                    raise ValueError(f"Line {line}: invalid vertex index")
                triangles.append(tuple(indices))
    if not vertices or not triangles:
        raise ValueError("Mesh requires finite vertices and triangular faces")
    return vertices, triangles


def subtract(left, right):
    return tuple(a - b for a, b in zip(left, right))


def cross(a, b):
    return (a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0])


def inspect(path, units):
    vertices, triangles = load(path)
    unique_faces = Counter(tuple(sorted(face)) for face in triangles)
    oriented_edges = defaultdict(list)
    degenerate = 0
    origin = vertices[0]
    signed_volume_terms = []
    parents = list(range(len(triangles)))

    def root(face):
        while face != parents[face]:
            parents[face] = parents[parents[face]]
            face = parents[face]
        return face

    for index, (i, j, k) in enumerate(triangles):
        a, b, c = vertices[i], vertices[j], vertices[k]
        normal = cross(subtract(b, a), subtract(c, a))
        if not any(normal):
            degenerate += 1
        signed_volume_terms.append(sum(x*y for x, y in zip(subtract(a, origin),
                                   cross(subtract(b, origin), subtract(c, origin)))) / 6)
        for start, end in {(i, j), (j, k), (k, i)}:
            oriented_edges[min(start, end), max(start, end)].append((index, start < end))

    boundary = nonmanifold = inconsistent = 0
    for adjacent in oriented_edges.values():
        count = len(adjacent)
        boundary += count == 1
        nonmanifold += count > 2
        inconsistent += count == 2 and adjacent[0][1] == adjacent[1][1]
        first = adjacent[0][0]
        for face, _ in adjacent[1:]:
            parents[root(face)] = root(first)

    mins = [min(axis) for axis in zip(*vertices)]
    maxes = [max(axis) for axis in zip(*vertices)]
    duplicates = sum(count-1 for count in unique_faces.values())
    closed_oriented_edges = not any((boundary, nonmanifold, inconsistent, degenerate, duplicates))
    signed_volume = math.fsum(signed_volume_terms) if closed_oriented_edges else None
    with path.open("rb") as source:
        sha256 = hashlib.file_digest(source, "sha256").hexdigest()
    return {
        "sha256": sha256, "units_declared_by_caller": units, "vertices": len(vertices),
        "triangles": len(triangles), "edge_connected_components": len({root(i) for i in range(len(triangles))}),
        "duplicate_faces": duplicates, "zero_area_triangles": degenerate, "boundary_edges": boundary,
        "nonmanifold_edges": nonmanifold, "inconsistent_winding_edges": inconsistent,
        "bounds_min": mins, "bounds_max": maxes, "extents": list(subtract(maxes, mins)),
        "oriented_closed_edge_incidence": closed_oriented_edges,
        "signed_volume_if_closed": signed_volume,
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("mesh", type=Path)
    parser.add_argument("--units", default="unknown", choices=["m", "cm", "mm", "unknown"])
    args = parser.parse_args()
    try:
        print(json.dumps(inspect(args.mesh, args.units), indent=2, allow_nan=False))
    except (OSError, ValueError, OverflowError) as error:
        parser.exit(1, f"inspect_obj: {error}\n")


if __name__ == "__main__":
    main()

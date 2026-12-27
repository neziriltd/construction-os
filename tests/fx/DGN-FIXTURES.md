# DGN test files

- `dgn_3d.dgn` – written by GDAL's DGN driver (MIT licence, seed file from GDAL) from three test shapes.
- `dgn_mix.dgn` – a GDAL-written 2D file with arcs, a circle, a rotated ellipse and a text element added by `dgn_mk.py`
  from the published DGN V7 element layout. GDAL reads the result the same way as the Construction-OS reader (checked when made).

# DWG test files

- `dwg_r2000.dwg` – our own drawing (`dwg_r2000_src.dxf`, made with ezdxf) saved as DWG 2000 with the LibreDWG command-line tool,
  used only to make this file. No LibreDWG code is part of Construction-OS. The Construction-OS DWG reader was also checked on a
  test drawing saved in DWG 2000, 2004, 2010, 2013 and 2018: lines, circles, arcs, points, text and layers, with blocks and
  dimensions exploded, matched an independent reading of the same drawing.

#!/usr/bin/env python3
"""Blender 4.x: original ChangeGrows leaf, true 3D bevel, physically based materials.
Run from the repository root:
blender -b -t 4 --python scripts/render_leaf_blender.py -- --film 01-liquid-chrome --frames 180 --fps 30
Renders transparent PNGs into build/leaf-gallery/<film>/ for film encoding.
"""
import argparse
import json
import math
import pathlib
import re
import sys

import bpy

ROOT=pathlib.Path(__file__).resolve().parent.parent
MANIFEST=json.loads((ROOT/"assets/leaf-gallery/manifest.json").read_text())
NUM=r"-?\d+(?:\.\d+)?(?:[eE][-+]?\d+)?"

def official_svg_outline():
    source=(ROOT/"assets/changegrows-leaf.svg").read_text()
    d=re.search(r'<path[^>]*d="([^"]+)"',source).group(1)
    tokens=re.findall(r'[MCQZ]|'+NUM,d)
    coords=[];cursor=(0.,0.);start=None;i=0
    def blend(P,Q,u):return (P[0]*(1-u)+Q[0]*u,P[1]*(1-u)+Q[1]*u)
    while i<len(tokens):
        op=tokens[i];i+=1
        if op=='M':
            cursor=(float(tokens[i]),float(tokens[i+1]));i+=2;start=cursor;coords.append(cursor)
        elif op=='C':
            a=(float(tokens[i]),float(tokens[i+1]));b=(float(tokens[i+2]),float(tokens[i+3]));end=(float(tokens[i+4]),float(tokens[i+5]));i+=6
            for step in range(1,17):
                t=step/16;u=1-t
                coords.append((u*u*u*cursor[0]+3*u*u*t*a[0]+3*u*t*t*b[0]+t*t*t*end[0],u*u*u*cursor[1]+3*u*u*t*a[1]+3*u*t*t*b[1]+t*t*t*end[1]))
            cursor=end
        elif op=='Q':
            ctrl=(float(tokens[i]),float(tokens[i+1]));end=(float(tokens[i+2]),float(tokens[i+3]));i+=4
            for step in range(1,17):
                t=step/16;u=1-t
                coords.append((u*u*cursor[0]+2*u*t*ctrl[0]+t*t*end[0],u*u*cursor[1]+2*u*t*ctrl[1]+t*t*end[1]))
            cursor=end
        elif op=='Z':
            break
        else:raise RuntimeError("Unsupported official SVG path command "+op)
    if coords[-1]==start:coords.pop()
    assert len(coords)>100
    return coords

COLORS={
 "01-liquid-chrome":("#8299ae","#f7fafb","#151f2a",.98,.13,.0),
 "02-opal-refraction":("#77d5cb","#f4dfeb","#ada1ed",.22,.10,.62),
 "03-kintsugi-porcelain":("#eee6de","#a78d75","#fcf5e3",.12,.29,.0),
 "04-rose-copper":("#884a59","#f9c3a3","#3b213a",.93,.24,.0),
 "05-cathedral-glass":("#e8a9aa","#a2e8df","#9c95d4",.2,.1,.7),
 "06-silk-origami":("#965c85","#efc3c1","#543a73",.22,.35,.0),
 "07-first-bloom":("#266a58","#d6eeb1","#e1b6b5",.15,.28,.0),
 "08-city-awakens":("#1b263f","#e2b08e","#526c88",.35,.26,.0),
 "09-lights-at-home":("#333548","#ecc69d","#666483",.23,.3,.0),
 "10-constellation":("#11172c","#f4c6d8","#927fa5",.72,.24,.0),
 "11-crystal-prism":("#a9d8df","#ead1e7","#bcb7ee",.34,.11,.78),
 "12-family-tree":("#256454","#d5c18f","#bcddd3",.25,.34,.0)
}

def rgba(h):
    h=h.strip('#');return tuple((int(h[j:j+2],16)/255)**2.2 for j in (0,2,4))+(1,)

def film_is_chrome():
    return CURRENT_FILM == '01-liquid-chrome'

CURRENT_FILM = None

def leaf_object():
    pts=official_svg_outline()
    curve=bpy.data.curves.new("ChangeGrows original two-leaf silhouette","CURVE")
    curve.dimensions='2D'
    curve.fill_mode='BOTH'
    curve.resolution_u=48
    curve.extrude=.083 if film_is_chrome() else .024
    curve.bevel_depth=.025 if film_is_chrome() else .013
    curve.bevel_resolution=8 if film_is_chrome() else 5
    spline=curve.splines.new('POLY');spline.points.add(len(pts)-1)
    for j,(x,y) in enumerate(pts):spline.points[j].co=((x-625)/200,(660-y)/200,0,1)
    spline.use_cyclic_u=True
    obj=bpy.data.objects.new("OFFICIAL SILHOUETTE - do not reshape",curve)
    bpy.context.collection.objects.link(obj)
    return obj

def material(film):
    c1,c2,c3,metal,rough,trans=COLORS[film]
    m=bpy.data.materials.new("Physical medium — "+film)
    m.diffuse_color=rgba(c1)
    m.use_nodes=True
    nodes=m.node_tree.nodes;links=m.node_tree.links
    bsdf=nodes.get('Principled BSDF')
    bsdf.inputs["Metallic"].default_value=1.0 if film_is_chrome() else metal
    bsdf.inputs["Roughness"].default_value=.065 if film_is_chrome() else rough
    if film_is_chrome():
        bsdf.inputs["Base Color"].default_value=(.76,.82,.9,1)
        # Truly polished chrome: no procedural color clouds, bumps, or normal distortion.
        # All visible animation comes from reflections of physical light cards.
        return m,None
    for name,val in (("Transmission Weight",trans),("Coat Weight",.36),("Coat Roughness",.1)):
        if name in bsdf.inputs:bsdf.inputs[name].default_value=val
    tex=nodes.new("ShaderNodeTexNoise");tex.inputs["Scale"].default_value=4.5
    tex.inputs["Detail"].default_value=6
    tex.inputs["Roughness"].default_value=.63
    coords=nodes.new("ShaderNodeTexCoord")
    mapping=nodes.new("ShaderNodeMapping")
    links.new(coords.outputs["Generated"],mapping.inputs["Vector"])
    links.new(mapping.outputs["Vector"],tex.inputs["Vector"])
    ramp=nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].position=.24;ramp.color_ramp.elements[0].color=rgba(c1)
    ramp.color_ramp.elements[1].position=.77;ramp.color_ramp.elements[1].color=rgba(c2)
    middle=ramp.color_ramp.elements.new(.52);middle.color=rgba(c3)
    links.new(tex.outputs["Fac"],ramp.inputs["Fac"])
    links.new(ramp.outputs["Color"],bsdf.inputs["Base Color"])
    bump=nodes.new("ShaderNodeBump");bump.inputs["Strength"].default_value=.12
    bump.inputs["Distance"].default_value=.025
    links.new(tex.outputs["Fac"],bump.inputs["Height"])
    links.new(bump.outputs["Normal"],bsdf.inputs["Normal"])
    return m,mapping

def look_at(obj,pt):
    from mathutils import Vector
    obj.rotation_euler=(Vector(pt)-obj.location).to_track_quat('-Z','Y').to_euler()

def setup(film,frames,fps):
    global CURRENT_FILM
    CURRENT_FILM = film
    bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
    scene=bpy.context.scene
    scene.render.engine='CYCLES'
    scene.cycles.samples=72 if film_is_chrome() else 48
    # Debian/Ubuntu Blender packages may be built without OpenImageDenoiser.
    try:bpy.context.view_layer.cycles.use_denoising=False
    except (AttributeError,TypeError):pass
    try:scene.cycles.use_denoising=False
    except (AttributeError,TypeError):pass
    scene.render.film_transparent=True
    scene.render.resolution_x=1030
    scene.render.resolution_y=600
    scene.render.resolution_percentage=100
    scene.render.image_settings.file_format='PNG'
    scene.render.image_settings.color_mode='RGBA'
    scene.render.film_transparent=True
    try:scene.view_settings.view_transform='AgX'
    except TypeError:scene.view_settings.view_transform='Filmic'
    scene.frame_start=1;scene.frame_end=frames;scene.render.fps=fps
    world=bpy.data.worlds.new('Dark gallery studio');scene.world=world
    world.use_nodes=True;world.node_tree.nodes["Background"].inputs["Color"].default_value=(.007,.009,.015,1)
    world.node_tree.nodes["Background"].inputs["Strength"].default_value=.14
    leaf=leaf_object()
    m, mapping=material(film)
    leaf.data.materials.append(m)
    # Keep the camera-facing silhouette absolutely fixed; animate only the material.
    if mapping is not None:
        for frame,dx in [(1,0),(frames,1.8)]:
            mapping.inputs["Location"].default_value=(dx,.15*math.sin(dx*3),0)
            mapping.inputs["Location"].keyframe_insert(data_path="default_value",frame=frame)
    if film_is_chrome():
        # Smoothly moving studio reflection cards; no geometry rotation or changing outline.
        # Matching endpoints makes the clip loop with no lighting jump.
        def card(name, x, y, z, width, height, strength, color):
            mesh=bpy.data.meshes.new(name)
            mesh.from_pydata([(-width/2,-height/2,0),(width/2,-height/2,0),(width/2,height/2,0),(-width/2,height/2,0)],[],[(0,1,2,3)])
            mesh.update()
            obj=bpy.data.objects.new(name,mesh);scene.collection.objects.link(obj)
            mat=bpy.data.materials.new(name+' emission');mat.use_nodes=True
            nodes=mat.node_tree.nodes;nodes.clear()
            emission=nodes.new('ShaderNodeEmission');emission.inputs['Color'].default_value=(*color,1);emission.inputs['Strength'].default_value=strength
            output=nodes.new('ShaderNodeOutputMaterial');mat.node_tree.links.new(emission.outputs[0],output.inputs['Surface'])
            obj.data.materials.append(mat);obj.location=(x,y,z)
            return obj
        # Broad white cards define the polished body; a narrow strip provides a crisp highlight.
        card('Large white softbox',-2.15,.5,2.5,1.35,5.5,3.1,(1,1,1))
        card('Tall cool reflection',2.1,-.3,2.3,1.2,5.0,2.25,(.67,.82,1))
        strip=card('Animated razor-light sweep',-2.4,.2,2.9,.24,5.0,4.1,(1,1,1))
        for frame,x in [(1,-2.4),(max(2,frames//2),2.35),(frames,-2.4)]:
            strip.location.x=x;strip.keyframe_insert(data_path='location',frame=frame)
        if strip.animation_data and strip.animation_data.action:
            try:
                for fc in strip.animation_data.action.fcurves:
                    for kp in fc.keyframe_points:kp.interpolation='BEZIER'
            except AttributeError:pass
        # These cards produce reflections but are invisible as shapes to the camera.
        # A card is visible in reflections even when excluded from camera rays.
        # The cards sit behind the camera-facing mesh and are blocked by the metal.
    camdata=bpy.data.cameras.new("Gallery orthographic camera")
    cam=bpy.data.objects.new("Gallery orthographic camera",camdata)
    scene.collection.objects.link(cam);scene.camera=cam
    cam.location=(0,0,10);look_at(cam,(0,0,0))
    camdata.type='ORTHO';camdata.ortho_scale=5.15;camdata.lens=50
    for name,pos,power,size,color in [
      ("Broad silkbox",(-3,3,4),1100,4.3,(.89,.93,1.)),
      ("Warm edge",(3,-2,3),900,3.,(1.,.69,.5)),
      ("Rim",(.2,2.5,3),750,2.,(.66,.82,1.))]:
        lamp=bpy.data.lights.new(name,'AREA');lamp.energy=power;lamp.shape='DISK';lamp.size=size;lamp.color=color
        obj=bpy.data.objects.new(name,lamp);scene.collection.objects.link(obj);obj.location=pos;look_at(obj,(0,0,0))
    return scene

def main():
    args=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
    parser=argparse.ArgumentParser()
    parser.add_argument('--film',required=True,choices=COLORS.keys())
    parser.add_argument('--frames',type=int,default=180)
    parser.add_argument('--fps',type=int,default=30)
    cfg=parser.parse_args(args)
    scene=setup(cfg.film,cfg.frames,cfg.fps)
    out=ROOT/'build'/'leaf-gallery'/cfg.film
    out.mkdir(parents=True,exist_ok=True)
    scene.render.filepath=str(out/'frame-')
    bpy.ops.render.render(animation=True)
    print('Rendered',cfg.film,'frames',cfg.frames,'to',out)

if __name__=='__main__':main()

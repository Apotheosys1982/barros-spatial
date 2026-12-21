def deliver(name,animate=False):
 b.context.view_layer.update()
 b.ops.file.pack_all()
 b.context.preferences.filepaths.save_version=0
 b.ops.wm.save_as_mainfile(filepath=str(P('assets/'+name+'.blend').resolve()),compress=True)
 b.ops.export_scene.gltf(filepath=str(P('assets/'+name+'.glb').resolve()),export_format='GLB',export_animations=animate,export_animation_mode='ACTIVE_ACTIONS',export_skins=True,export_rest_position_armature=True,export_morph=True,export_frame_range=True,export_force_sampling=True,export_yup=True,export_extras=False)

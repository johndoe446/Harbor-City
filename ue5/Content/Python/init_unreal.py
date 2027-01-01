"""One-time local asset setup. Existing assets are never overwritten."""
import os
import unreal as ue

def build_harbor():
    folder = "/Game/Harbor"
    tools = ue.AssetToolsHelpers.get_asset_tools()
    lib = ue.EditorAssetLibrary
    if not lib.does_directory_exist(folder):
        lib.make_directory(folder)
    if not lib.does_asset_exist(folder + "/M_County"):
        mat = tools.create_asset("M_County", folder, ue.Material, ue.MaterialFactoryNew())
        mat.set_editor_property("two_sided", True)
        edit = ue.MaterialEditingLibrary
        color = edit.create_material_expression(mat, ue.MaterialExpressionVertexColor, -500, -220)
        uv = edit.create_material_expression(mat, ue.MaterialExpressionTextureCoordinate, -700, 120)
        metal = edit.create_material_expression(mat, ue.MaterialExpressionComponentMask, -350, 120)
        for channel in "rgba":
            metal.set_editor_property(channel, channel == "r")
        prop = ue.MaterialProperty
        if not all([
            edit.connect_material_property(color, "", prop.MP_BASE_COLOR),
            edit.connect_material_property(color, "A", prop.MP_ROUGHNESS),
            edit.connect_material_expressions(uv, "", metal, ""),
            edit.connect_material_property(metal, "", prop.MP_METALLIC)
        ]):
            raise RuntimeError("Could not connect the county material. Check the material pins.")
        edit.recompile_material(mat)
        lib.save_loaded_asset(mat, False)
    for name in ("City","EngineLoop"):
        path = folder + "/" + name
        if lib.does_asset_exist(path):
            continue
        task = ue.AssetImportTask()
        src = os.path.join(ue.Paths.project_dir(), "Tools", "Sound", name + ".wav")
        task.set_editor_property("filename", ue.Paths.convert_relative_path_to_full(src))
        task.set_editor_property("destination_path", folder)
        task.set_editor_property("automated", True)
        task.set_editor_property("save", True)
        tools.import_asset_tasks([task])
        sound = lib.load_asset(path)
        if sound:
            sound.set_editor_property("looping", True)
            lib.save_loaded_asset(sound, False)
    ue.log("Harbor City assets ready. Press Play in the main viewport.")

build_harbor()

def build_cards():
    lib = ue.EditorAssetLibrary
    folder = "/Game/Harbor"
    tools = ue.AssetToolsHelpers.get_asset_tools()
    if lib.does_asset_exist(folder + "/M_Cards"):
        return
    if not lib.does_asset_exist(folder + "/CountyAtlas"):
        task = ue.AssetImportTask()
        src = os.path.join(ue.Paths.project_dir(), "Tools", "CountyAtlas.png")
        task.set_editor_property("filename", ue.Paths.convert_relative_path_to_full(src))
        task.set_editor_property("destination_path", folder)
        task.set_editor_property("automated", True)
        task.set_editor_property("save", True)
        tools.import_asset_tasks([task])
    tex = lib.load_asset(folder + "/CountyAtlas")
    if not tex:
        ue.log_warning("No card atlas, keeping full pedestrian meshes.")
        return
    mat = tools.create_asset("M_Cards", folder, ue.Material, ue.MaterialFactoryNew())
    mat.set_editor_property("two_sided", True)
    mat.set_editor_property("blend_mode", ue.BlendMode.BLEND_MASKED)
    mat.set_editor_property("opacity_mask_clip_value", 0.36)
    edit = ue.MaterialEditingLibrary
    sample = edit.create_material_expression(mat, ue.MaterialExpressionTextureSample, -380, -40)
    sample.set_editor_property("texture", tex)
    if not (edit.connect_material_property(sample, "RGB", ue.MaterialProperty.MP_BASE_COLOR) and
            edit.connect_material_property(sample, "A", ue.MaterialProperty.MP_OPACITY_MASK)):
        raise RuntimeError("Card texture outputs could not be wired")
    edit.recompile_material(mat)
    lib.save_loaded_asset(mat, False)

build_cards()

def build_pavement():
    # Color and alpha retain the original material. UV0.g holds the upward
    # ground mask. UV0.r is metal. Sample only one shared world-space texture.
    folder = "/Game/Harbor"
    tools = ue.AssetToolsHelpers.get_asset_tools()
    lib = ue.EditorAssetLibrary
    if lib.does_asset_exist(folder + "/M_Tide27"):
        return
    if not lib.does_asset_exist(folder + "/Breakwater"):
        imp = ue.AssetImportTask()
        path = os.path.join(ue.Paths.project_dir(), "Tools", "Breakwater.png")
        for key,val in dict(filename=ue.Paths.convert_relative_path_to_full(path),destination_path=folder,automated=True,save=True).items():
            imp.set_editor_property(key,val)
        tools.import_asset_tasks([imp])
    tex = lib.load_asset(folder + "/Breakwater")
    if not tex:
        return
    tex.set_editor_property("srgb",False)
    tex.set_editor_property("compression_settings",ue.TextureCompressionSettings.TC_MASKS)
    lib.save_loaded_asset(tex,False)
    m = tools.create_asset("M_Tide27",folder,ue.Material,ue.MaterialFactoryNew())
    m.set_editor_property("two_sided",True)
    E=ue.MaterialEditingLibrary
    def make(kind,x,y,**params):
        n=E.create_material_expression(m,getattr(ue,"MaterialExpression"+kind),x,y)
        for k,v in params.items():
            n.set_editor_property(k,v)
        return n
    def wire(a,b,k=""):
        node,pin=a if isinstance(a,tuple) else (a,"")
        if not E.connect_material_expressions(node,pin,b,k):
            raise RuntimeError("Harbor material pin failed "+pin+" / "+k)
    def math(op,a,b,x,y):
        node=make(op,x,y)
        wire(a,node,"A")
        wire(b,node,"B")
        return node
    def mask(source,r,g,x,y):
        node=make("ComponentMask",x,y,r=r,g=g,b=False,a=False)
        wire(source,node)
        return node
    def scalar(v,x,y):
        return make("Constant",x,y,r=v)
    uv=make("TextureCoordinate",-1680,400)
    metal=mask(uv,True,False,-1400,280)
    ground=mask(uv,False,True,-1400,580)
    world=mask(make("WorldPosition",-2230,-500),True,True,-2000,-500)
    scaled=math("Multiply",world,scalar(.0028,-1980,-320),-1770,-500)
    texel=make("TextureSample",-1500,-500,texture=tex,sampler_type=ue.MaterialSamplerType.SAMPLERTYPE_MASKS)
    wire(scaled,texel,"UVs")
    v=make("VertexColor",-740,180)
    wet=make("ScalarParameter",-1450,850,parameter_name="Wet",default_value=0.)
    local=math("Multiply",wet,ground,-1130,620)
    def adjust(channel,coeff,loss,y):
        delta=math("Subtract",(texel,channel),scalar(.72,-1400,y+80),-1160,y)
        grain=math("Multiply",delta,ground,-960,y)
        detail=math("Multiply",grain,scalar(coeff,-940,y+130),-730,y)
        moisture=math("Multiply",local,scalar(loss,-920,y+230),-720,y+180)
        return math("Subtract",math("Add",scalar(1.,-670,y-130),detail,-490,y),moisture,-330,y)
    base=math("Multiply",v,adjust("R",.61,.26,-660),-150,-420)
    rough=math("Multiply",(v,"A"),adjust("G",.40,.65,1000),-150,630)
    # Zero UV1 on vehicles, people and street props means full visibility.
    # Keep the direct diffuse color, wetness and metal channels independent.
    uv1=make("TextureCoordinate",-1450,1580,coordinate_index=1)
    blocked=mask(uv1,True,False,-1190,1580)
    strength=make("ScalarParameter",-1180,1750,parameter_name="SkyStrength",default_value=.48)
    amount=math("Multiply",blocked,strength,-840,1580)
    ao=math("Subtract",scalar(1.,-800,1420),amount,-520,1510)
    for source,slot in [(base,'MP_BASE_COLOR'),(rough,'MP_ROUGHNESS'),(metal,'MP_METALLIC'),(ao,'MP_AMBIENT_OCCLUSION')]:
        if not E.connect_material_property(source,"",getattr(ue.MaterialProperty,slot)):
            raise RuntimeError("Harbor material output failed "+slot)
    E.recompile_material(m)
    lib.save_loaded_asset(m,False)
try:
    build_pavement()
except Exception as exc:
    ue.log_warning("M_Tide27 setup incomplete. Retain M_County. "+str(exc))

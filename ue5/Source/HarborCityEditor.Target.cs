using UnrealBuildTool;
public class HarborCityEditorTarget : TargetRules
{
    public HarborCityEditorTarget(TargetInfo Target) : base(Target)
    {
        Type = TargetType.Editor;
        DefaultBuildSettings = BuildSettingsVersion.V5;
        IncludeOrderVersion = EngineIncludeOrderVersion.Unreal5_6;
        ExtraModuleNames.Add("HarborCity");
    }
}

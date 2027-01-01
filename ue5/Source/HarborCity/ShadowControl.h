#pragma once
#include "CoreMinimal.h"
#include "HAL/IConsoleManager.h"
#include "RHI.h"
#include "RenderUtils.h"

// The sun is Harbor's only movable shadow-casting light. The default light
// policy follows r.RayTracing.Shadows. This CVar is global across PIE worlds.
struct FHarborShadowControl {
    bool bChanged=false;
    int32 Original=0,Last=0;
    static IConsoleVariable* Setting(){
        return IConsoleManager::Get().FindConsoleVariable(TEXT("r.RayTracing.Shadows"));
    }
    static bool Available(){
#if RHI_RAYTRACING
        if(!IsRayTracingEnabled() || !GRHISupportsRayTracingShaders || !Setting())return false;
        auto& CM=IConsoleManager::Get();
        const auto* Mesh=CM.FindConsoleVariable(TEXT("r.RayTracing.Geometry.ProceduralMeshes"));
        const auto* Force=CM.FindConsoleVariable(TEXT("r.RayTracing.ForceAllRayTracingEffects"));
        return (!Mesh||Mesh->GetInt()!=0)&&(!Force||Force->GetInt()<0);
#else
        return false;
#endif
    }
    static bool Requested(){
        return Available() && Setting()->GetInt()!=0;
    }
    static void Write(IConsoleVariable* Value,int32 Mode){
        auto Priority=static_cast<EConsoleVariableFlags>(Value->GetFlags()&ECVF_SetByMask);
        Value->Set(Mode,Priority);
    }
    bool Select(bool Enable){
        if(!Available())return false;
        auto* Value=Setting();
        if(!bChanged)Original=Value->GetInt();
        Last=Enable?1:0;
        Write(Value,Last);
        bChanged=true;
        return Value->GetInt()==Last;
    }
    void Restore(){
        auto* Value=Setting();
        if(bChanged && Value && Value->GetInt()==Last)Write(Value,Original);
        bChanged=false;
    }
};

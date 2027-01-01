#pragma once
#include "SaveData.h"
#include "Async/Async.h"
#include "Misc/FileHelper.h"
#include "Misc/Paths.h"
#include "HAL/FileManager.h"
// Write only the older bank. A partial or failed write leaves the selected bank intact.
struct FHarborSlots {
 struct FSlot {uint64 Serial=0;int32 Bank=-1;};
 FSlot Slots[3];
 int32 Manual=1,Writing=-1;
 double Seconds=0;
 TFuture<bool> Task;
 static FString Path(int32 Slot,int32 Bank){
  return FPaths::ProjectSavedDir()/FString::Printf(TEXT("SaveGames/County%d_%d.hcs"),Slot,Bank);
 }
 static std::string Fetch(int32 Slot,int32 Bank){
  FString Filename=Path(Slot,Bank);
  int64 Size=IFileManager::Get().FileSize(*Filename);
  if(Size<1||Size>65536)return {};
  TArray<uint8> Data;
  if(!FFileHelper::LoadFileToArray(Data,*Filename)||Data.Num()!=Size)return {};
  return std::string(reinterpret_cast<const char*>(Data.GetData()),Data.Num());
 }
 bool Load(hc::County& Game,int32 Slot){
  if(Writing==Slot){Game.say("Save in progress");return false;}
  auto& State=Slots[Slot];uint64_t Revision=0;
  State.Bank=hc::Journal::newest(Game,Fetch(Slot,0),Fetch(Slot,1),Revision);
  State.Serial=Revision;
  if(State.Bank<0)return false;
  Seconds=0;return true;
 }
 void Poll(hc::County& Game,bool Wait=false){
  if(Writing<0||(!Wait&&!Task.IsReady()))return;
  if(Task.Get()){
   auto& State=Slots[Writing];++State.Serial;State.Bank=State.Bank==0?1:0;
   if(Writing)Game.say("Saved in slot "+std::to_string(Writing));
  }else Game.say("Could not write save. Previous bank retained.");
  Writing=-1;
 }
 void Write(hc::County& Game,int32 Slot){
  Poll(Game);
  if(Writing>=0){if(Slot)Game.say("Save busy. Try again.");return;}
  auto& State=Slots[Slot];
  if(State.Bank<0&&Slot){auto Copy=Game;Load(Copy,Slot);}
  auto Bytes=hc::Journal::pack(Game,State.Serial+1);
  auto File=Path(Slot,State.Bank==0?1:0);
  Writing=Slot;
  Task=Async(EAsyncExecution::ThreadPool,[File,Bytes=std::move(Bytes)](){
   IFileManager::Get().MakeDirectory(*FPaths::GetPath(File),true);
   TArray<uint8> Raw;Raw.Append(reinterpret_cast<const uint8*>(Bytes.data()),int32(Bytes.size()));
   TArray<uint8> Verify;
   return FFileHelper::SaveArrayToFile(Raw,*File)&&FFileHelper::LoadFileToArray(Verify,*File)&&Verify==Raw;
  });
  if(!Slot)Seconds=0;
 }
};
